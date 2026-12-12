import { describe, it, expect } from 'vitest';
import { generateExportFilename, formatScaleLabel } from './imageExporter.js';

describe('Image Exporter Utilities', () => {
  it('generates clean sanitized PNG and SVG filenames from the code filename', () => {
    expect(generateExportFilename('counter.ts')).toBe('codeshot-counter.png');
    expect(generateExportFilename('my test app.js')).toBe('codeshot-my-test-app.png');
    expect(generateExportFilename('pipeline.v2.py', 'svg')).toBe('codeshot-pipeline.v2.svg');
    expect(generateExportFilename('')).toBe('codeshot.png');
  });

  it('formats scale labels concisely', () => {
    expect(formatScaleLabel(1)).toBe('1x');
    expect(formatScaleLabel(2)).toBe('2x');
    expect(formatScaleLabel(3)).toBe('3x');
  });
});
