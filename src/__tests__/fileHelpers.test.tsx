import {
  //   formatBytes,
  removeFileExtension,
  truncatedFileName,
} from '@/lib/helpers/stringHelpers';
import { describe, expect, it } from 'vitest';

describe('removeFileExtension', () => {
  it('should remove extension from file name', () => {
    expect(removeFileExtension('document.pdf')).toBe('document');
    expect(removeFileExtension('video.mp4')).toBe('video');
    expect(removeFileExtension('image.jpg.png')).toBe('image.jpg');
  });

  it('should handle file names without extension', () => {
    expect(removeFileExtension('filename')).toBe('filename');
  });

  it('should handle file names with multiple dots', () => {
    expect(removeFileExtension('my.favorite.video.mp4')).toBe(
      'my.favorite.video',
    );
  });
});

describe('truncatedFileName', () => {
  it('should truncate file name if it exceeds max length', () => {
    const longFileName = {
      value: 'this_is_a_very_long_filename_that_needs_truncating.pdf',
      maxLength: 20,
    };
    expect(truncatedFileName(longFileName)).toBe('this_is_a_very_long_...');
  });

  it('should not truncate file name if within max length', () => {
    const shortFileName = { value: 'short.pdf', maxLength: 20 };
    expect(truncatedFileName(shortFileName)).toBe('short.pdf');
  });

  it('should use default max length if not specified', () => {
    const fileName = { value: 'regular_filename.pdf' };
    expect(truncatedFileName(fileName)).toBe('regular_filename.pdf...');
  });

  it('should handle empty file names', () => {
    expect(truncatedFileName({ value: '' })).toBe('');
  });
});
