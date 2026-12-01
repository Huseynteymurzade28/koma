import { File, FileMode, type FileHandle } from 'expo-file-system';

import { utf8 } from './bytes';

// A PDF with one full-page JPEG per page and nothing else: the smallest file
// any reader opens. JPEG goes in as is (DCTDecode), so nothing is re-encoded.

export type PdfPage = { jpeg: Uint8Array; width: number; height: number };

// A4 in points; a Koma page has the same 1 : 1.414 shape
const PAGE_W = 595.28;
const PAGE_H = 841.89;

// a text string in UTF-16 with a byte order mark, as hex: safe for any title
function pdfText(s: string) {
  let hex = 'FEFF';
  for (let i = 0; i < s.length; i++) hex += s.charCodeAt(i).toString(16).padStart(4, '0').toUpperCase();
  return `<${hex}>`;
}

class Out {
  at = 0;
  offsets: number[] = [];
  constructor(private handle: FileHandle) {}
  async put(data: string | Uint8Array) {
    const bytes = typeof data === 'string' ? utf8(data) : data;
    await this.handle.writeBytes(bytes);
    this.at += bytes.length;
  }
  // starts object n; objects are numbered from 1 in the order written
  async obj(n: number, body: string) {
    this.offsets[n] = this.at;
    await this.put(`${n} 0 obj\n${body}\nendobj\n`);
  }
}

export async function writePdf(file: File, pages: PdfPage[], title: string) {
  if (file.exists) file.delete();
  file.create();
  const handle = file.open(FileMode.WriteOnly);
  try {
    const out = new Out(handle);
    // 1 catalog, 2 page tree, 3 info, then three objects a page: page, contents, image
    const pageObj = (i: number) => 4 + i * 3;
    await out.put('%PDF-1.4\n%\xe2\xe3\xcf\xd3\n');
    await out.obj(1, '<< /Type /Catalog /Pages 2 0 R >>');
    const kids = pages.map((_, i) => `${pageObj(i)} 0 R`).join(' ');
    await out.obj(2, `<< /Type /Pages /Kids [${kids}] /Count ${pages.length} >>`);
    await out.obj(3, `<< /Title ${pdfText(title)} /Producer (Koma) >>`);
    for (let i = 0; i < pages.length; i++) {
      const p = pages[i];
      const n = pageObj(i);
      await out.obj(
        n,
        `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE_W} ${PAGE_H}] ` +
          `/Resources << /XObject << /Im0 ${n + 2} 0 R >> >> /Contents ${n + 1} 0 R >>`,
      );
      const draw = `q ${PAGE_W} 0 0 ${PAGE_H} 0 0 cm /Im0 Do Q`;
      await out.obj(n + 1, `<< /Length ${draw.length} >>\nstream\n${draw}\nendstream`);
      out.offsets[n + 2] = out.at;
      await out.put(
        `${n + 2} 0 obj\n<< /Type /XObject /Subtype /Image /Width ${p.width} /Height ${p.height} ` +
          `/ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${p.jpeg.length} >>\nstream\n`,
      );
      await out.put(p.jpeg);
      await out.put('\nendstream\nendobj\n');
    }
    const count = 4 + pages.length * 3;
    const xref = out.at;
    let table = `xref\n0 ${count}\n0000000000 65535 f \n`;
    for (let n = 1; n < count; n++) table += `${String(out.offsets[n]).padStart(10, '0')} 00000 n \n`;
    await out.put(table);
    await out.put(`trailer\n<< /Size ${count} /Root 1 0 R /Info 3 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
  } finally {
    handle.close();
  }
}
