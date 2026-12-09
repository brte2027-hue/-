import * as htmlToImage from 'html-to-image';
import { gn } from './pedhinamuEngine';

interface PdfPageImage {
  jpg: Uint8Array;
  W: number;
  H: number;
  land: boolean;
}

export function buildPdfBlob(pages: PdfPageImage[]): Blob {
  const enc = new TextEncoder();
  const parts: (Uint8Array | string)[] = [];
  const offs: number[] = [];
  let pos = 0;

  const add = (x: Uint8Array | string) => {
    const b = typeof x === 'string' ? enc.encode(x) : x;
    parts.push(b);
    pos += b.length;
  };

  const obj = (id: number, fn: () => void) => {
    offs[id] = pos;
    add(`${id} 0 obj\n`);
    fn();
    add('\nendobj\n');
  };

  const n = pages.length;
  add('%PDF-1.4\n');
  obj(1, () => add('<< /Type /Catalog /Pages 2 0 R >>'));
  obj(2, () =>
    add(`<< /Type /Pages /Count ${n} /Kids [${pages.map((_, i) => `${3 + 3 * i} 0 R`).join(' ')}] >>`)
  );

  pages.forEach((q, i) => {
    const pw = q.land ? 841.89 : 595.28;
    const ph = q.land ? 595.28 : 841.89;
    const c = `q ${pw} 0 0 ${ph} 0 0 cm /Im0 Do Q`;
    obj(3 + 3 * i, () =>
      add(
        `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pw} ${ph}] /Resources << /XObject << /Im0 ${5 + 3 * i} 0 R >> >> /Contents ${4 + 3 * i} 0 R >>`
      )
    );
    obj(4 + 3 * i, () => add(`<< /Length ${c.length} >>\nstream\n${c}\nendstream`));
    obj(5 + 3 * i, () => {
      add(
        `<< /Type /XObject /Subtype /Image /Width ${q.W} /Height ${q.H} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${q.jpg.length} >>\nstream\n`
      );
      add(q.jpg);
      add('\nendstream');
    });
  });

  const xr = pos;
  const tot = 3 + 3 * n;
  add(`xref\n0 ${tot}\n0000000000 65535 f \n`);
  for (let i = 1; i < tot; i++) {
    add(`${String(offs[i]).padStart(10, '0')} 00000 n \n`);
  }
  add(`trailer\n<< /Size ${tot} /Root 1 0 R >>\nstartxref\n${xr}\n%%EOF`);
  return new Blob(parts as BlobPart[], { type: 'application/pdf' });
}

export async function savePdfBlob(blob: Blob, title: string): Promise<void> {
  const name =
    `${
      String(title || 'PDF')
        .replace(/[\\/:*?"<>|]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim() || 'PDF'
    }.pdf`;

  const win = window as unknown as {
    AndroidApp?: { savePdf?: (fileName: string, base64: string) => void };
  };

  if (win.AndroidApp?.savePdf) {
    const u = new Uint8Array(await blob.arrayBuffer());
    let bin = '';
    for (let i = 0; i < u.length; i += 0x8000) {
      bin += String.fromCharCode(...u.subarray(i, i + 0x8000));
    }
    win.AndroidApp.savePdf(name, btoa(bin));
    return;
  }

  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.append(a);
  a.click();
  setTimeout(() => {
    a.remove();
    URL.revokeObjectURL(url);
  }, 5000);
}

async function waitForImages(node: HTMLElement): Promise<void> {
  const imgs = [...node.querySelectorAll('img')];
  await Promise.all(
    imgs.map(async (img) => {
      if (!img.getAttribute('src')) return;
      if (!img.complete) {
        await new Promise<void>((resolve) => {
          const done = () => resolve();
          img.addEventListener('load', done, { once: true });
          img.addEventListener('error', done, { once: true });
          setTimeout(done, 1500);
        });
      }
      if (typeof img.decode === 'function') {
        await img.decode().catch(() => {});
      }
    })
  );
}

export interface RunPdfOptions {
  title: string;
  holderId: 'out' | 'docs' | 'regout' | 'nmout';
  source: HTMLElement[] | ((holder: HTMLElement) => HTMLElement[]);
  onProgress?: (label: string) => void;
}

export interface PdfReadyResult {
  blob: Blob;
  title: string;
  pageCount: number;
  jpgPages: Uint8Array[];
}

export async function exportElementsToPdf({
  title,
  holderId,
  source,
  onProgress,
}: RunPdfOptions): Promise<PdfReadyResult> {
  const holder = document.createElement('div');
  holder.id = holderId;
  holder.style.cssText =
    'position:fixed;left:-99999px;top:0;display:block;zoom:1;padding:0;margin:0;background:#fff;color:#111;width:max-content;max-width:none;height:auto;overflow:visible;transform:none';
  document.body.append(holder);

  try {
    await document.fonts?.ready.catch(() => {});

    const nodes =
      typeof source === 'function'
        ? source(holder)
        : source.map((n) => {
            const c = n.cloneNode(true) as HTMLElement;
            holder.append(c);
            return c;
          });

    if (!nodes.length) {
      throw new Error('પાનું મળ્યું નથી');
    }

    const pg: PdfPageImage[] = [];

    for (let i = 0; i < nodes.length; i++) {
      onProgress?.(`PDF બની રહી છે… ${gn(i + 1)}/${gn(nodes.length)}`);
      await new Promise((r) => setTimeout(r, 30));

      const c = nodes[i];
      c.style.margin = '0';
      c.style.boxShadow = 'none';
      c.style.zoom = '1';
      c.style.transform = 'none';
      c.style.maxWidth = 'none';

      if (holderId === 'docs') {
        c.querySelectorAll('.bar').forEach((e) => e.remove());
      }

      await waitForImages(c);

      const w = c.offsetWidth;
      const h = c.offsetHeight;
      if (!w || !h) {
        throw new Error('પાનાનું માપ મળ્યું નથી');
      }

      const land = w > h;
      const W = land ? 3508 : 2480;
      const H = land ? 2480 : 3508;
      const k = Math.min(W / w, H / h);

      const cv = await htmlToImage.toCanvas(c, {
        pixelRatio: k,
        backgroundColor: '#fff',
        width: w,
        height: h,
        skipFonts: true,
      });

      const pc = document.createElement('canvas');
      pc.width = W;
      pc.height = H;
      const ctx = pc.getContext('2d');
      if (!ctx) {
        throw new Error('કેનવાસ ઉપલબ્ધ નથી');
      }
      ctx.fillStyle = '#fff';
      ctx.fillRect(0, 0, W, H);
      const fit = Math.min(1, W / cv.width, H / cv.height);
      const dw = Math.round(cv.width * fit);
      const dh = Math.round(cv.height * fit);
      ctx.drawImage(
        cv,
        0,
        0,
        cv.width,
        cv.height,
        Math.round((W - dw) / 2),
        Math.round((H - dh) / 2),
        dw,
        dh
      );

      const blob = await new Promise<Blob | null>((resolve) =>
        pc.toBlob(resolve, 'image/jpeg', 0.92)
      );
      if (!blob) {
        throw new Error('PDF ચિત્ર તૈયાર થયું નથી');
      }

      pg.push({
        jpg: new Uint8Array(await blob.arrayBuffer()),
        W,
        H,
        land,
      });

      cv.width = 0;
      cv.height = 0;
      pc.width = 0;
      pc.height = 0;
    }

    const blob = buildPdfBlob(pg);
    return {
      blob,
      title,
      pageCount: pg.length,
      jpgPages: pg.map((q) => q.jpg),
    };
  } finally {
    holder.remove();
  }
}
