/**
 * Cross-platform document download & share utility for Elimika Online.
 *
 * Handles every runtime reliably:
 * 1. Capacitor Android APK with native `ElimikaFileSaver` Capacitor plugin (or legacy
 *    `window.ElimikaFileSaver` bridge) -> writes directly into Android `Downloads/` via
 *    MediaStore (API 29+) or external Downloads directory (API < 29).
 * 2. iOS standalone Home Screen PWAs -> invokes Web Share Level 2 (`navigator.share({ files })`)
 *    so users can Save to Files or share immediately, falling back to server attachment download.
 * 3. Mobile browsers & installed Android PWAs/TWAs on Vercel serverless (`elimika.online`) ->
 *    uses stateless single-request `POST /api/export-file` returning `Content-Disposition: attachment`
 *    directly in the same lambda (zero cross-instance memory loss), with Web Share / blob fallback.
 * 4. Persistent mobile hosts (localhost / single-instance server) -> prepares a same-origin
 *    HTTPS GET download token via `/api/export-file/prepare`, falling back to `POST /api/export-file`.
 * 5. Desktop browsers -> triggers an instant synchronous `blob:` `<a download>` (works offline).
 */

import { Capacitor, registerPlugin } from '@capacitor/core';

interface ElimikaFileSaverPluginContract {
  saveBase64File: (options: {
    filename: string;
    mimeType: string;
    base64Data: string;
  }) => Promise<{ saved?: boolean; filename?: string }>;
}

const NativeElimikaFileSaver =
  registerPlugin<ElimikaFileSaverPluginContract>('ElimikaFileSaver');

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
  method:
    | 'native-android'
    | 'web-share'
    | 'external-browser-download'
    | 'server-get-download'
    | 'server-attachment'
    | 'blob-anchor';
  filename: string;
  downloadUrl?: string;
}

const PREPARED_DOWNLOAD_PATH_RE = /^\/api\/export-file\/[a-f0-9]{48}(?:\/[A-Za-z0-9._%-]+)?$/;
const PREPARE_TIMEOUT_MS = 8_000;

declare global {
  interface Window {
    ElimikaFileSaver?: {
      saveBase64File: (filename: string, mimeType: string, base64Data: string) => boolean;
    };
    Capacitor?: {
      isNativePlatform?: () => boolean;
      Plugins?: {
        ElimikaFileSaver?: {
          saveBase64File: (options: {
            filename: string;
            mimeType: string;
            base64Data: string;
          }) => Promise<{ saved?: boolean; filename?: string }>;
        };
      };
    };
  }
}

export function isAndroidWebViewOrCapacitor(): boolean {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  const hasCapacitorGlobal =
    Capacitor.isNativePlatform() ||
    (typeof window !== 'undefined' && Boolean(window.Capacitor?.isNativePlatform?.()));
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

function isServerlessProductionHost(): boolean {
  if (typeof window === 'undefined') return false;
  const host = (window.location?.hostname || '').toLowerCase();
  return (
    host === 'elimika.online' ||
    host.endsWith('.elimika.online') ||
    host === 'elimika.co.tz' ||
    host.endsWith('.elimika.co.tz')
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

interface PreparedServerDownload {
  url: string;
  filename: string;
}

async function prepareServerGetDownloadUrl(
  bytes: Uint8Array,
  filename: string,
  mimeType: ExportMimeType
): Promise<PreparedServerDownload | null> {
  if (typeof window === 'undefined' || typeof fetch !== 'function') return null;
  const proto = window.location?.protocol || '';
  if (proto !== 'http:' && proto !== 'https:') return null;
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return null;

  const currentOrigin = window.location.origin.replace(/\/+$/, '');
  if (!currentOrigin) return null;

  const base64Data = uint8ArrayToBase64(bytes);
  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timeoutId = controller
    ? window.setTimeout(() => controller.abort(), PREPARE_TIMEOUT_MS)
    : null;

  try {
    const response = await fetch(`${currentOrigin}/api/export-file/prepare`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        filename,
        mimeType,
        base64Data,
      }),
      signal: controller?.signal,
    });

    if (!response.ok) {
      return null;
    }

    const contentType = (response.headers.get('content-type') || '').toLowerCase();
    if (!contentType.includes('application/json')) {
      return null;
    }

    const data = (await response.json()) as {
      ok?: boolean;
      filename?: string;
      downloadPath?: string;
    };

    if (
      data?.ok === true &&
      typeof data.downloadPath === 'string' &&
      PREPARED_DOWNLOAD_PATH_RE.test(data.downloadPath)
    ) {
      return {
        url: `${currentOrigin}${data.downloadPath}`,
        filename: typeof data.filename === 'string' && data.filename.trim() ? data.filename : filename,
      };
    }
  } catch {
    // Caller falls back to stateless POST form or blob download
  } finally {
    if (timeoutId !== null) {
      window.clearTimeout(timeoutId);
    }
  }

  return null;
}

function submitServerAttachmentForm(
  bytes: Uint8Array,
  filename: string,
  mimeType: ExportMimeType,
  useHiddenIframe = false,
  actionBase = ''
): boolean {
  if (typeof document === 'undefined' || typeof window === 'undefined') return false;
  const proto = window.location?.protocol || '';
  if (proto !== 'http:' && proto !== 'https:') return false;
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return false;

  const base64Data = uint8ArrayToBase64(bytes);

  let iframe: HTMLIFrameElement | null = null;
  const form = document.createElement('form');
  form.method = 'POST';
  form.action = actionBase ? `${actionBase.replace(/\/+$/, '')}/api/export-file` : '/api/export-file';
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
    const ext =
      mimeType === 'application/pdf'
        ? '.pdf'
        : mimeType === 'application/msword'
          ? '.doc'
          : '.xlsx';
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

  // 1a. Native Capacitor 8 Android Plugin via registerPlugin (works even when window.Capacitor.Plugins is empty)
  if (Capacitor.isNativePlatform() || isAndroidWebViewOrCapacitor()) {
    try {
      const base64Data = uint8ArrayToBase64(bytes);
      if (Capacitor.isNativePlatform()) {
        const res = await NativeElimikaFileSaver.saveBase64File({
          filename: payload.filename,
          mimeType: payload.mimeType,
          base64Data,
        });
        if (res?.saved !== false) {
          return { method: 'native-android', filename: res?.filename || payload.filename };
        }
      }
    } catch (err) {
      console.warn('Capacitor registerPlugin ElimikaFileSaver failed, trying fallback bridge:', err);
    }
  }

  // 1b. Direct window.Capacitor.Plugins bridge fallback
  const capacitorSaver =
    typeof window !== 'undefined' ? window.Capacitor?.Plugins?.ElimikaFileSaver : undefined;
  if (capacitorSaver && typeof capacitorSaver.saveBase64File === 'function') {
    try {
      const base64Data = uint8ArrayToBase64(bytes);
      const res = await capacitorSaver.saveBase64File({
        filename: payload.filename,
        mimeType: payload.mimeType,
        base64Data,
      });
      if (res?.saved !== false) {
        return { method: 'native-android', filename: res?.filename || payload.filename };
      }
    } catch (err) {
      console.warn('Capacitor ElimikaFileSaver plugin failed, trying legacy bridge:', err);
    }
  }

  // 1b. Legacy sync Android @JavascriptInterface bridge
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
      console.warn('Native Android file saver bridge failed, falling back:', err);
    }
  }

  // 2. iOS standalone Home Screen PWA -> invoke native Save / Share sheet synchronously
  if (isIosDevice() && isStandalonePwa() && canNativeShareFile(payload.mimeType)) {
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

  // 3. Mobile browsers, installed Android PWAs/TWAs, in-app browsers, and older Android WebViews
  if (isMobileOrEmbeddedBrowser()) {
    // 3a. Older Play Store APK / Android WebView lacking native ElimikaFileSaver:
    // Prefer Web Share Level 2 if supported, then stateless same-origin POST attachment.
    if (isAndroidWebViewOrCapacitor()) {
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
        }
      }

      const submitted = submitServerAttachmentForm(
        bytes,
        payload.filename,
        payload.mimeType,
        false,
        ''
      );
      if (submitted) {
        return { method: 'server-attachment', filename: payload.filename };
      }

      triggerBlobAnchorDownload(payload);
      return { method: 'blob-anchor', filename: payload.filename };
    }

    // 3b. Vercel serverless production domains (`elimika.online`, `elimika.co.tz`):
    // Use stateless single-request POST `/api/export-file` directly so the response returns
    // `Content-Disposition: attachment` from the exact same serverless instance (zero 404s).
    if (isServerlessProductionHost()) {
      const submitted = submitServerAttachmentForm(
        bytes,
        payload.filename,
        payload.mimeType,
        false,
        ''
      );
      if (submitted) {
        return { method: 'server-attachment', filename: payload.filename };
      }

      triggerBlobAnchorDownload(payload);
      return { method: 'blob-anchor', filename: payload.filename };
    }

    // 3c. Persistent single-instance server (localhost / dev preview):
    // Try same-origin prepared GET first, falling back to stateless POST and blob download.
    const prepared = await prepareServerGetDownloadUrl(
      bytes,
      payload.filename,
      payload.mimeType
    );
    if (prepared) {
      window.location.assign(prepared.url);
      return {
        method: 'server-get-download',
        filename: prepared.filename,
        downloadUrl: prepared.url,
      };
    }

    const submitted = submitServerAttachmentForm(
      bytes,
      payload.filename,
      payload.mimeType,
      false,
      ''
    );
    if (submitted) {
      return { method: 'server-attachment', filename: payload.filename };
    }

    triggerBlobAnchorDownload(payload);
    return { method: 'blob-anchor', filename: payload.filename };
  }

  // 4. Desktop browsers -> instant offline-capable blob download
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
