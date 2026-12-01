import { File, FileMode, type FileHandle } from 'expo-file-system';

import { crc32, fromUtf8, utf8 } from './bytes';

// A minimal zip archive, for comic book files (.cbz) and library backups.
// Entries are stored, not deflated: they are PNG and JPEG files, already
// compressed. Written straight to disk through a file handle, so a large
// archive never has to fit in memory at once. The reader handles stored
// entries only, which is what this writer makes.

// 1 January 2026, 00:00: zip wants a DOS date, and the real one adds nothing
const DOS_TIME = 0;
const DOS_DATE = ((2026 - 1980) << 9) | (1 << 5) | 1;
const UTF8_NAMES = 1 << 11;

type Entry = { name: Uint8Array; crc: number; size: number; offset: number };

export class ZipWriter {
  private handle: FileHandle;
  private entries: Entry[] = [];
  private at = 0;

  constructor(file: File) {
    if (file.exists) file.delete();
    file.create();
    this.handle = file.open(FileMode.WriteOnly);
  }

  private async put(bytes: Uint8Array) {
    await this.handle.writeBytes(bytes);
    this.at += bytes.length;
  }

  async add(name: string, data: Uint8Array) {
    const n = utf8(name);
    const crc = crc32(data);
    const head = new DataView(new ArrayBuffer(30));
    head.setUint32(0, 0x04034b50, true);
    head.setUint16(4, 20, true); // version needed
    head.setUint16(6, UTF8_NAMES, true);
    head.setUint16(8, 0, true); // stored
    head.setUint16(10, DOS_TIME, true);
    head.setUint16(12, DOS_DATE, true);
    head.setUint32(14, crc, true);
    head.setUint32(18, data.length, true);
    head.setUint32(22, data.length, true);
    head.setUint16(26, n.length, true);
    head.setUint16(28, 0, true);
    this.entries.push({ name: n, crc, size: data.length, offset: this.at });
    await this.put(new Uint8Array(head.buffer));
    await this.put(n);
    await this.put(data);
  }

  async close() {
    const start = this.at;
    for (const e of this.entries) {
      const d = new DataView(new ArrayBuffer(46));
      d.setUint32(0, 0x02014b50, true);
      d.setUint16(4, 20, true); // made by
      d.setUint16(6, 20, true); // needed
      d.setUint16(8, UTF8_NAMES, true);
      d.setUint16(10, 0, true);
      d.setUint16(12, DOS_TIME, true);
      d.setUint16(14, DOS_DATE, true);
      d.setUint32(16, e.crc, true);
      d.setUint32(20, e.size, true);
      d.setUint32(24, e.size, true);
      d.setUint16(28, e.name.length, true);
      // extra, comment, disk, internal and external attributes stay 0
      d.setUint32(42, e.offset, true);
      await this.put(new Uint8Array(d.buffer));
      await this.put(e.name);
    }
    const end = new DataView(new ArrayBuffer(22));
    end.setUint32(0, 0x06054b50, true);
    end.setUint16(8, this.entries.length, true);
    end.setUint16(10, this.entries.length, true);
    end.setUint32(12, this.at - start, true);
    end.setUint32(16, start, true);
    await this.put(new Uint8Array(end.buffer));
    this.handle.close();
  }
}

export type ZipEntry = { name: string; size: number; crc: number; offset: number };

// Reads an archive's table of contents; read entries with readEntry().
export class ZipReader {
  private handle: FileHandle;
  entries: ZipEntry[] = [];

  constructor(file: File) {
    this.handle = file.open(FileMode.ReadOnly);
    const size = this.handle.size ?? 0;
    // the end record sits in the last 22 bytes, or before a comment of up to 64 KB
    const tail = Math.min(size, 22 + 0xffff);
    this.handle.offset = size - tail;
    const buf = this.handle.readBytesSync(tail);
    const v = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
    let eocd = -1;
    for (let i = buf.length - 22; i >= 0; i--) {
      if (v.getUint32(i, true) === 0x06054b50) {
        eocd = i;
        break;
      }
    }
    if (eocd < 0) throw new Error('This is not a zip file.');
    const count = v.getUint16(eocd + 10, true);
    const dirSize = v.getUint32(eocd + 12, true);
    const dirAt = v.getUint32(eocd + 16, true);
    if (dirAt + dirSize > size) throw new Error('The file is damaged.');
    this.handle.offset = dirAt;
    const dir = this.handle.readBytesSync(dirSize);
    const d = new DataView(dir.buffer, dir.byteOffset, dir.byteLength);
    let p = 0;
    for (let i = 0; i < count; i++) {
      if (p + 46 > dir.length || d.getUint32(p, true) !== 0x02014b50) throw new Error('The file is damaged.');
      const method = d.getUint16(p + 10, true);
      const crc = d.getUint32(p + 16, true);
      const packed = d.getUint32(p + 20, true);
      const unpacked = d.getUint32(p + 24, true);
      const nameLen = d.getUint16(p + 28, true);
      const extraLen = d.getUint16(p + 30, true);
      const commentLen = d.getUint16(p + 32, true);
      const offset = d.getUint32(p + 42, true);
      const name = fromUtf8(dir.subarray(p + 46, p + 46 + nameLen));
      if (method !== 0 || packed !== unpacked) throw new Error('This file was not made by Koma.');
      this.entries.push({ name, size: unpacked, crc, offset });
      p += 46 + nameLen + extraLen + commentLen;
    }
  }

  async read(entry: ZipEntry): Promise<Uint8Array> {
    this.handle.offset = entry.offset;
    const head = await this.handle.readBytes(30);
    const h = new DataView(head.buffer, head.byteOffset, head.byteLength);
    if (head.length < 30 || h.getUint32(0, true) !== 0x04034b50) throw new Error('The file is damaged.');
    this.handle.offset = entry.offset + 30 + h.getUint16(26, true) + h.getUint16(28, true);
    const data = await this.handle.readBytes(entry.size);
    if (data.length !== entry.size || crc32(data) !== entry.crc) throw new Error(`The file is damaged: ${entry.name}`);
    return data;
  }

  close() {
    this.handle.close();
  }
}
