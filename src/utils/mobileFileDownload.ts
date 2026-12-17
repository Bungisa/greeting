/**
 * Cross-platform document download & share utility for Elimika Tanzania.
 *
 * Handles every runtime reliably:
 * 1. Capacitor Android APK with native `ElimikaFileSaver` bridge -> writes directly into Android
 *    Downloads/ via MediaStore (API 29+) or external Downloads directory (API < 29).
 * 2. Capacitor / Android WebView (without native bridge yet), in-app social browsers, and
 *    iOS standalone Home Screen PWAs -> prefers Web Share Level 2 (`navigator.share({ files })`)
 *    when available, otherwise submits a POST form to `/api/export-file` which responds with a
 *    real `Content-Disposition: attachment` binary stream.
 * 3. Standard desktop & mobile browsers (Chrome, Samsung Internet, Edge, Firefox, Safari) and
 *    installed Android Chrome WebAPKs -> triggers a native `blob:` `<a download>` immediately
 *    (works offline too) with a generous 60s object-URL lifetime.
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
  method: 'native-android' | 'web-share' | 'blob-anchor' | 'server-attachment';
  filename: string;
}

declare global {
  interface Window {
    ElimikaFileSaver?: {
      saveBase64File: (filename: string, mimeType: string, base64Data: string) => boolean;
    };
  }
}

export function isAndroidWebViewOrCapacitor(): boolean {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  const hasCapacitorGlobal =
    typeof window !== 'undefined' &&
    Boolean((window as Window & { Capacitor?: { isNativePlatform?: () => boolean } }).Capacitor?.isNativePlatform?.());
  return hasCapacitorGlobal || /ElimikaCapacitorApp|Capacitor|; wv\)|\bwv\)/i.test(ua);
}

export function isInAppSocialBrowser(): boolean {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  return /FBAN|FBAV|Instagram|Line\/|WhatsApp|Snapchat|Twitter|MicroMessenger/i.test(ua);
}

export function isIosDevice(): boolean {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  const isTouchMac =
    typeof navigator.platform === 'string' &&
    navigator.platform === 'MacIntel' &&
    typeof navigator.maxTouchPoints === 'number' &&
    navigator.maxTouchPoints > 1;
  return /iPhone|iPad|iPod/i.test(ua) || isTouchMac;
}

export function isStandalonePwa(): boolean {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') return false;
  return (
    (typeof window.matchMedia === 'function' &&
      window.matchMedia('(display-mode: standalone)').matches) ||
    Boolean((navigator as Navigator & { standalone?: boolean }).standalone)
  );
}

export function isMobileOrEmbeddedBrowser(): boolean {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  const isMobileUa =
    /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini|Mobile|Tablet|CriOS|FxiOS|EdgiOS|SamsungBrowser/i.test(
      ua
    );
  return (
    isMobileUa ||
    isIosDevice() ||
    isStandalonePwa() ||
    isAndroidWebViewOrCapacitor() ||
    isInAppSocialBrowser()
  );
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

function submitServerAttachmentForm(
  bytes: Uint8Array,
  filename: string,
  mimeType: ExportMimeType,
  useHiddenIframe = true
): boolean {
  if (typeof document === 'undefined' || typeof window === 'undefined') return false;
  const proto = window.location?.protocol || '';
  if (proto !== 'http:' && proto !== 'https:') return false;
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return false;

  const base64Data = uint8ArrayToBase64(bytes);

  let iframe: HTMLIFrameElement | null = null;
  const form = document.createElement('form');
  form.method = 'POST';
  form.action = '/api/export-file';
  form.enctype = 'application/x-www-form-urlencoded';
  form.style.display = 'none';
  form.setAttribute('accept-charset', 'utf-8');

  if (useHiddenIframe) {
    const frameName = `elimika_dl_${Date.now()}_${Math.floor(Math.random() * 10000)}`;
    iframe = document.createElement('iframe');
    iframe.name = frameName;
    iframe.style.display = 'none';
    iframe.setAttribute('aria-hidden', 'true');
    document.body.appendChild(iframe);
    form.target = frameName;
  }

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
      if (iframe && iframe.parentNode) {
        iframe.parentNode.removeChild(iframe);
      }
    }, 30_000);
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
 * Downloads a document reliably across Capacitor Android APK, Android WebView,
 * installed PWAs (Android & iOS), mobile browsers, and desktop browsers.
 */
export async function downloadDocumentFile(
  payload: DocumentDownloadPayload
): Promise<DownloadResult | 'cancelled'> {
  const bytes = payloadToUint8Array(payload);

  // 1. Native Capacitor Android bridge (saves directly to Android Downloads/)
  if (typeof window !== 'undefined' && typeof window.ElimikaFileSaver?.saveBase64File === 'function') {
    try {
      const base64Data = uint8ArrayToBase64(bytes);
      const saved = window.ElimikaFileSaver.saveBase64File(
        payload.filename,
        payload.mimeType,
        base64Data
      );
      if (saved) {
        return { method: 'native-android', filename: payload.filename };
      }
    } catch (err) {
      console.warn('Native Android file saver failed, falling back:', err);
    }
  }

  const isEmbeddedShell =
    isAndroidWebViewOrCapacitor() ||
    isInAppSocialBrowser() ||
    (isIosDevice() && isStandalonePwa());

  // 2. Embedded shells (Capacitor APK without native bridge, Android WebView, in-app browsers, iOS PWA)
  if (isEmbeddedShell) {
    // 2a. Native OS share/save sheet works reliably even in already-installed shells & iOS PWAs
    if (canNativeShareFile(payload.mimeType)) {
      const blob = payloadToBlob(payload);
      const file = new File([blob], payload.filename, { type: payload.mimeType });
      try {
        await navigator.share({
          title: payload.filename,
          files: [file],
        });
        return { method: 'web-share', filename: payload.filename };
      } catch (err) {
        if (err instanceof Error && err.name === 'AbortError') {
          return 'cancelled';
        }
        // Fall through to server attachment download
      }
    }

    // 2b. Server attachment download (use top-level form on iOS PWA, hidden iframe elsewhere)
    const submitted = submitServerAttachmentForm(
      bytes,
      payload.filename,
      payload.mimeType,
      !isIosDevice()
    );
    if (submitted) {
      return { method: 'server-attachment', filename: payload.filename };
    }
  }

  // 3. Standard mobile & desktop browsers + Android Chrome standalone PWA
  // Direct blob anchor download is instantaneous, works offline, and avoids SW/network issues.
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
    }
  }

  return downloadDocumentFile(payload);
}
