/**
 * Mobile-proof document download & share utility.
 *
 * Why this exists:
 * - Android WebView / Capacitor APKs silently ignore `blob:` anchor downloads.
 * - iOS Safari & standalone iOS PWAs frequently drop programmatic `blob:` `.doc` downloads
 *   or fail when `URL.revokeObjectURL()` runs too quickly.
 * - `window.print()` is a no-op in many mobile shells and in-app browsers.
 *
 * Strategy:
 * - On mobile / tablet / WebView / iOS / Android browsers (when served over http/https & online),
 *   submit a synchronous hidden POST form to `/api/export-file`, which returns a genuine
 *   `Content-Disposition: attachment` binary HTTP response so the OS native download manager
 *   saves the file straight to the phone's Downloads / Files folder without leaving the app.
 * - On desktop browsers (or offline), trigger a standard Blob download with a generous 60s
 *   object-URL lifetime so slower devices finish saving cleanly.
 * - Also provides native Web Share (`navigator.share({ files })`) so phone users can send
 *   files directly to WhatsApp, Google Drive, WPS Office, or Files.
 */

export type ExportMimeType =
  | 'application/pdf'
  | 'application/msword'
  | 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';

export interface DocumentDownloadPayload {
  /** UTF-8 string (e.g. Word HTML doc) or raw binary bytes (PDF / XLSX). */
  content: string | Uint8Array;
  /** Target filename including extension, e.g. `BIOLOGY_FORM_ONE_LESSON_PLAN.pdf`. */
  filename: string;
  /** Whitelisted MIME type matching the server export endpoint. */
  mimeType: ExportMimeType;
  /** Optional UTF-8 BOM prefix when `content` is a string (useful for MS Word `.doc`). */
  includeUtf8Bom?: boolean;
}

export interface DownloadResult {
  method: 'server-attachment' | 'blob-anchor' | 'web-share';
  filename: string;
}

export function isMobileOrEmbeddedBrowser(): boolean {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  const isTouchMac =
    typeof navigator.platform === 'string' &&
    navigator.platform === 'MacIntel' &&
    typeof navigator.maxTouchPoints === 'number' &&
    navigator.maxTouchPoints > 1;
  const isMobileUa =
    /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini|Mobile|Tablet|CriOS|FxiOS|EdgiOS|SamsungBrowser|wv\)|; wv\)/i.test(
      ua
    );
  const isStandalonePwa =
    (typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(display-mode: standalone)').matches) ||
    Boolean((navigator as Navigator & { standalone?: boolean }).standalone);
  const isInAppWebView =
    /FBAN|FBAV|Instagram|Line\/|WhatsApp|Snapchat|Twitter|MicroMessenger|Capacitor/i.test(ua);

  return isMobileUa || isTouchMac || isStandalonePwa || isInAppWebView;
}

export function uint8ArrayToBase64(bytes: Uint8Array): string {
  const chunkSize = 0x8000;
  const chunks: string[] = [];
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const sub = bytes.subarray(i, Math.min(i + chunkSize, bytes.length));
    let binary = '';
    for (let j = 0; j < sub.length; j += 1) {
      binary += String.fromCharCode(sub[j]);
    }
    chunks.push(binary);
  }
  return btoa(chunks.join(''));
}

function payloadToUint8Array(payload: DocumentDownloadPayload): Uint8Array {
  if (payload.content instanceof Uint8Array) {
    return payload.content;
  }
  const text = payload.includeUtf8Bom ? `\ufeff${payload.content}` : payload.content;
  return new TextEncoder().encode(text);
}

function payloadToBlob(payload: DocumentDownloadPayload): Blob {
  const bytes = payloadToUint8Array(payload);
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  return new Blob([copy.buffer], { type: payload.mimeType });
}

function submitServerAttachmentForm(bytes: Uint8Array, filename: string, mimeType: ExportMimeType): boolean {
  if (typeof document === 'undefined' || typeof window === 'undefined') return false;
  const proto = window.location?.protocol || '';
  if (proto !== 'http:' && proto !== 'https:') return false;
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return false;

  const base64Data = uint8ArrayToBase64(bytes);

  const form = document.createElement('form');
  form.method = 'POST';
  form.action = '/api/export-file';
  form.enctype = 'application/x-www-form-urlencoded';
  form.style.display = 'none';
  form.setAttribute('accept-charset', 'utf-8');

  const addField = (name: string, value: string) => {
    const input = document.createElement('input');
    input.type = 'hidden';
    input.name = name;
    input.value = value;
    form.appendChild(input);
  };

  addField('filename', filename);
  addField('mimeType', mimeType);
  addField('base64Data', base64Data);

  document.body.appendChild(form);
  try {
    form.submit();
    return true;
  } finally {
    window.setTimeout(() => {
      if (form.parentNode) {
        form.parentNode.removeChild(form);
      }
    }, 5000);
  }
}

function triggerBlobAnchorDownload(payload: DocumentDownloadPayload): void {
  const blob = payloadToBlob(payload);
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = payload.filename;
  a.rel = 'noopener';
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();
  window.setTimeout(() => {
    if (a.parentNode) {
      a.parentNode.removeChild(a);
    }
    URL.revokeObjectURL(url);
  }, 60_000);
}

/**
 * Checks whether the current browser/phone supports native file sharing (Web Share Level 2).
 */
export function canNativeShareFile(mimeType: ExportMimeType = 'application/pdf'): boolean {
  if (typeof navigator === 'undefined' || typeof File === 'undefined') return false;
  if (typeof navigator.share !== 'function' || typeof navigator.canShare !== 'function') {
    return false;
  }
  try {
    const ext = mimeType === 'application/pdf' ? '.pdf' : mimeType === 'application/msword' ? '.doc' : '.xlsx';
    const probe = new File(['test'], `probe${ext}`, { type: mimeType });
    return navigator.canShare({ files: [probe] });
  } catch {
    return false;
  }
}

/**
 * Downloads a document reliably across Android, iOS, WebView/PWA, and Desktop browsers.
 * Runs synchronously so mobile browsers preserve user-gesture activation.
 */
export function downloadDocumentFile(payload: DocumentDownloadPayload): DownloadResult {
  const bytes = payloadToUint8Array(payload);

  if (isMobileOrEmbeddedBrowser()) {
    const submitted = submitServerAttachmentForm(bytes, payload.filename, payload.mimeType);
    if (submitted) {
      return { method: 'server-attachment', filename: payload.filename };
    }
  }

  triggerBlobAnchorDownload(payload);
  return { method: 'blob-anchor', filename: payload.filename };
}

/**
 * Opens the native mobile Share / Save sheet (Files, WhatsApp, Drive, WPS Office),
 * gracefully falling back to `downloadDocumentFile` when native file sharing is unavailable.
 */
export async function shareOrDownloadDocumentFile(
  payload: DocumentDownloadPayload,
  shareTitle?: string
): Promise<DownloadResult | 'cancelled'> {
  if (canNativeShareFile(payload.mimeType)) {
    const blob = payloadToBlob(payload);
    const file = new File([blob], payload.filename, { type: payload.mimeType });
    try {
      await navigator.share({
        title: shareTitle || payload.filename,
        files: [file],
      });
      return { method: 'web-share', filename: payload.filename };
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') {
        return 'cancelled';
      }
      // Fall through to reliable direct download if native share fails
    }
  }

  return downloadDocumentFile(payload);
}
