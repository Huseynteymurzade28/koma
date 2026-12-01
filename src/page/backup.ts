import { Directory, File } from 'expo-file-system';

import { fromUtf8, utf8 } from '@/archive/bytes';
import { ZipReader, ZipWriter } from '@/archive/zip';
import { outFile } from './export';
import { pageDir, parsePage, root } from './store';

// A backup is a zip of the library: each chapter's page.json, its photos and
// its thumbnail, under pages/<id>/. Subject masks and page exports are left
// out; the app makes them again. Restoring adds the chapters that are not on
// the phone yet and never overwrites one that is.

const MANIFEST = 'koma-backup.json';
// what a backup may contain; anything else in the file is ignored
const ENTRY = /^pages\/([a-z0-9]{4,40})\/(page\.json|page\.png|p[a-z0-9]+\.jpg)$/;
const KEEP = /^(page\.json|page\.png|p[a-z0-9]+\.jpg)$/;

export async function backupLibrary(): Promise<{ uri: string; chapters: number }> {
  const day = new Date().toISOString().slice(0, 10);
  const file = outFile(`Koma backup ${day}.koma`);
  const zip = new ZipWriter(file);
  let chapters = 0;
  try {
    const dirs = root().list().filter((e): e is Directory => e instanceof Directory);
    const ids: string[] = [];
    for (const dir of dirs) {
      if (!new File(dir, 'page.json').exists) continue;
      ids.push(dir.name);
      for (const entry of dir.list()) {
        if (entry instanceof File && KEEP.test(entry.name)) await zip.add(`pages/${dir.name}/${entry.name}`, await entry.bytes());
      }
      chapters++;
    }
    await zip.add(MANIFEST, utf8(JSON.stringify({ app: 'koma', format: 1, chapters: ids, at: Date.now() })));
  } finally {
    await zip.close();
  }
  return { uri: file.uri, chapters };
}

export async function restoreBackup(file: File): Promise<{ added: number; skipped: number }> {
  const zip = new ZipReader(file);
  try {
    const manifest = zip.entries.find((e) => e.name === MANIFEST);
    if (!manifest) throw new Error('This is not a Koma backup.');
    const meta = JSON.parse(fromUtf8(await zip.read(manifest)));
    if (meta?.app !== 'koma' || meta.format !== 1) throw new Error('This backup was made by a newer Koma. Update the app first.');

    const byId = new Map<string, typeof zip.entries>();
    for (const entry of zip.entries) {
      const m = ENTRY.exec(entry.name);
      if (!m) continue;
      byId.set(m[1], [...(byId.get(m[1]) ?? []), entry]);
    }

    let added = 0;
    let skipped = 0;
    for (const [id, entries] of byId) {
      const json = entries.find((e) => e.name.endsWith('/page.json'));
      if (!json) continue;
      if (pageDir(id).exists) {
        skipped++;
        continue;
      }
      const page = parsePage(fromUtf8(await zip.read(json)));
      if (page.id !== id) continue;
      const dir = pageDir(id);
      dir.create();
      try {
        for (const entry of entries) {
          const out = new File(dir, entry.name.slice(entry.name.lastIndexOf('/') + 1));
          out.create();
          await out.write(await zip.read(entry));
        }
      } catch (e) {
        // half a chapter is worse than none
        dir.delete();
        throw e;
      }
      added++;
    }
    return { added, skipped };
  } finally {
    zip.close();
  }
}
