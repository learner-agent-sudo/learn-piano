// "My sheet music": import PDFs/photos, list them, and view them (view only).
import * as pdfjs from 'pdfjs-dist';
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { FileStore, type SheetFile } from '../store/files';
import { CARD_ART } from './art';
import { icon } from './icons';

pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;

const store = new FileStore();

const NOTE =
  "View only for now: the app can't yet read notes from a PDF or photo, so it can't listen along. " +
  'That needs AI and is planned for a later stage.';

function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls?: string, text?: string): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
}

function fmtSize(bytes: number): string {
  return bytes >= 1024 * 1024
    ? `${(bytes / (1024 * 1024)).toFixed(1)} MB`
    : `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

function errorText(e: unknown): string {
  return e instanceof Error ? e.message : String(e);
}

/** Draws the screen; returns a cleanup that closes any open viewer. */
export async function renderSheets(root: HTMLElement, profileId: string): Promise<() => void> {
  const screen = el('div', 'screen');
  root.replaceChildren(screen);

  // Cleanup for whichever viewer is open (revokes object URLs, destroys PDF docs).
  let closeViewer: (() => void) | null = null;
  const stopViewer = () => {
    closeViewer?.();
    closeViewer = null;
  };

  const showList = async (): Promise<void> => {
    stopViewer();
    screen.replaceChildren();

    const input = el('input');
    input.type = 'file';
    input.accept = 'application/pdf,image/*';
    input.multiple = true;
    input.hidden = true;
    input.addEventListener('change', async () => {
      const picked = Array.from(input.files ?? []);
      input.value = '';
      for (const f of picked) {
        try {
          await store.add(profileId, f);
        } catch (e) {
          window.alert(`${f.name}: ${errorText(e)}`);
        }
      }
      await showList();
    });
    const importBtn = el('label', 'btn primary', 'Import PDF or photo');
    importBtn.prepend(icon('plus', 18));
    importBtn.append(input);

    const head = el('div', 'page-head');
    const text = el('div');
    text.append(el('h1', '', 'My sheet music'), el('p', 'lead', NOTE));
    head.append(text, importBtn);
    screen.append(head);

    const files = await store.list(profileId);
    if (files.length === 0) {
      // Spec 0007: an empty state with a picture instead of one grey line.
      const empty = el('div', 'card empty-state');
      const art = el('span', 'empty-art');
      art.append(CARD_ART.sheets());
      empty.append(art, el('strong', '', 'No sheet music yet'), el('p', 'muted', 'Import a PDF, or take a photo of a page, and it stays on this device.'));
      screen.append(empty);
      return;
    }

    const ul = el('ul', 'sheet-list');
    for (const f of files) {
      const li = el('li', 'card sheet-item');
      const badge = el('span', 'tip-icon');
      badge.append(icon('file', 22));
      const info = el('div', 'sheet-info');
      info.append(
        el('strong', '', f.name),
        el('div', 'muted', `${fmtSize(f.size)} · ${new Date(f.addedAt).toLocaleDateString()}`),
      );
      const openBtn = el('button', 'btn', 'Open');
      openBtn.prepend(icon('book', 18));
      openBtn.type = 'button';
      openBtn.addEventListener('click', () => void openSheet(f));
      const delBtn = el('button', 'btn danger', 'Delete');
      delBtn.prepend(icon('trash', 18));
      delBtn.type = 'button';
      delBtn.addEventListener('click', async () => {
        if (!window.confirm(`Delete "${f.name}"?`)) return;
        await store.remove(f.id);
        await showList();
      });
      li.append(badge, info, openBtn, delBtn);
      ul.append(li);
    }
    screen.append(ul);
  };

  const openSheet = async (f: SheetFile): Promise<void> => {
    stopViewer();
    const blob = await store.getBlob(f.id);
    if (!blob) {
      window.alert('That file could not be found.');
      await showList();
      return;
    }

    const viewer = el('div', 'sheet-viewer');
    const toolbar = el('div', 'viewer-toolbar');
    const closeBtn = el('button', 'btn', 'Close');
    closeBtn.prepend(icon('back', 18));
    closeBtn.type = 'button';
    closeBtn.addEventListener('click', () => void showList());
    toolbar.append(closeBtn, el('strong', '', f.name));
    const content = el('div');
    viewer.append(toolbar, content);
    screen.replaceChildren(viewer);

    if (f.type.startsWith('image/')) {
      const url = URL.createObjectURL(blob);
      closeViewer = () => URL.revokeObjectURL(url);
      const img = el('img');
      img.src = url;
      img.alt = f.name;
      img.style.maxWidth = '100%';
      content.append(img);
      return;
    }

    // PDF: one page at a time on a canvas.
    let doc: pdfjs.PDFDocumentProxy;
    try {
      doc = await pdfjs.getDocument({ data: await blob.arrayBuffer() }).promise;
    } catch (e) {
      window.alert(`Could not open ${f.name}: ${errorText(e)}`);
      await showList();
      return;
    }

    let page = 1;
    let zoom = 1;
    let renderSeq = 0;
    let task: { promise: Promise<void>; cancel(): void } | null = null;
    let closed = false;

    const canvas = el('canvas');
    canvas.style.display = 'block';
    canvas.style.maxWidth = 'none'; // zoom may make it wider than the screen
    content.style.overflow = 'auto';
    const pageLabel = el('span', 'muted', '');
    const prevBtn = el('button', 'btn', 'Prev');
    prevBtn.prepend(icon('arrowLeft', 18));
    const nextBtn = el('button', 'btn', 'Next');
    nextBtn.append(icon('arrowRight', 18));
    const zoomOutBtn = el('button', 'btn', 'Zoom out');
    const zoomInBtn = el('button', 'btn', 'Zoom in');
    for (const b of [prevBtn, nextBtn, zoomOutBtn, zoomInBtn]) b.type = 'button';
    toolbar.append(prevBtn, pageLabel, nextBtn, zoomOutBtn, zoomInBtn);
    content.append(canvas);

    const draw = async (): Promise<void> => {
      const seq = ++renderSeq;
      task?.cancel();
      task = null;
      const pg = await doc.getPage(page);
      if (closed || seq !== renderSeq) return;

      const dpr = window.devicePixelRatio || 1;
      const cssWidth = Math.min(root.clientWidth || 800, 1000) * zoom;
      const base = pg.getViewport({ scale: 1 });
      const cssScale = cssWidth / base.width;
      const cssHeight = base.height * cssScale;
      const vp = pg.getViewport({ scale: cssScale * dpr });

      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      canvas.width = Math.floor(vp.width);
      canvas.height = Math.floor(vp.height);
      canvas.style.width = `${cssWidth}px`;
      canvas.style.height = `${cssHeight}px`;

      const t = pg.render({ canvasContext: ctx, viewport: vp, canvas });
      task = t;
      try {
        await t.promise;
      } catch {
        // Cancelled by a newer render or by closing the viewer.
      }

      pageLabel.textContent = `${page} / ${doc.numPages}`;
      prevBtn.disabled = page <= 1;
      nextBtn.disabled = page >= doc.numPages;
      zoomOutBtn.disabled = zoom <= 0.5;
      zoomInBtn.disabled = zoom >= 3;
    };

    prevBtn.addEventListener('click', () => {
      if (page > 1) {
        page--;
        void draw();
      }
    });
    nextBtn.addEventListener('click', () => {
      if (page < doc.numPages) {
        page++;
        void draw();
      }
    });
    zoomOutBtn.addEventListener('click', () => {
      zoom = Math.max(0.5, zoom - 0.25);
      void draw();
    });
    zoomInBtn.addEventListener('click', () => {
      zoom = Math.min(3, zoom + 0.25);
      void draw();
    });

    closeViewer = () => {
      closed = true;
      task?.cancel();
      void doc.destroy();
    };

    await draw();
  };

  await showList();
  return stopViewer;
}
