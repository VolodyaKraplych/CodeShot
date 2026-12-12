import { toBlob, toPng, toSvg } from 'html-to-image';
import type { ExportOptions } from './types.js';

export function generateExportFilename(
  codeFilename: string,
  ext: 'png' | 'svg' = 'png'
): string {
  if (!codeFilename || !codeFilename.trim()) {
    return `codeshot.${ext}`;
  }

  const nameWithoutExt = codeFilename.replace(/\.[^/.]+$/, '').trim();
  if (!nameWithoutExt) {
    return `codeshot.${ext}`;
  }

  const sanitized = nameWithoutExt
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9._-]/g, '');

  return sanitized ? `codeshot-${sanitized}.${ext}` : `codeshot.${ext}`;
}

export function formatScaleLabel(scale: 1 | 2 | 3): string {
  switch (scale) {
    case 1:
      return '1x';
    case 2:
      return '2x';
    case 3:
      return '3x';
  }
}

export async function waitForFonts(): Promise<void> {
  if (typeof document !== 'undefined' && 'fonts' in document) {
    try {
      await document.fonts.ready;
    } catch {
      // Ignore font readiness errors in unsupported environments.
    }
  }
}

export async function exportToPng(
  element: HTMLElement,
  options: ExportOptions
): Promise<void> {
  await waitForFonts();

  const dataUrl = await toPng(element, {
    pixelRatio: options.scale,
    cacheBust: true,
  });

  triggerDownload(dataUrl, generateExportFilename(options.filename, 'png'));
}

export async function exportToSvg(
  element: HTMLElement,
  options: ExportOptions
): Promise<void> {
  await waitForFonts();

  const dataUrl = await toSvg(element, {
    cacheBust: true,
  });

  triggerDownload(dataUrl, generateExportFilename(options.filename, 'svg'));
}

export async function copyToClipboard(
  element: HTMLElement,
  options: ExportOptions
): Promise<'copied' | 'unsupported'> {
  await waitForFonts();

  if (
    typeof navigator === 'undefined' ||
    !navigator.clipboard ||
    typeof window.ClipboardItem === 'undefined'
  ) {
    return 'unsupported';
  }

  const blob = await toBlob(element, {
    pixelRatio: options.scale,
    cacheBust: true,
  });

  if (!blob) {
    throw new Error('Failed to create image blob');
  }

  try {
    await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
    return 'copied';
  } catch {
    return 'unsupported';
  }
}

function triggerDownload(href: string, filename: string): void {
  const link = document.createElement('a');
  link.download = filename;
  link.href = href;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
