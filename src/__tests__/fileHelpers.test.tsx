import {
  formatBytes,
  removeFileExtension,
  truncatedFileName,
  uploadFileTypeChecker,
  videoFileTypeChecker,
} from '@/lib/helpers/stringHelpers';
import { describe, expect, it } from 'vitest';

describe('videoFileTypeChecker', () => {
  it('should return true for valid video file types', () => {
    expect(videoFileTypeChecker('video.mp4')).toBe(true);
    expect(videoFileTypeChecker('movie.mov')).toBe(true);
    expect(videoFileTypeChecker('clip.avi')).toBe(true);
  });

  it('should return false for invalid video file types', () => {
    expect(videoFileTypeChecker('document.pdf')).toBe(false);
    expect(videoFileTypeChecker('image.jpg')).toBe(false);
  });

  it('should handle empty or undefined input', () => {
    expect(videoFileTypeChecker('')).toBe(false);
    expect(videoFileTypeChecker(undefined as any)).toBe(false);
  });
});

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

describe('uploadFileTypeChecker', () => {
  it('should identify audio files', () => {
    expect(uploadFileTypeChecker('music.mp3')).toBe('audio');
    expect(uploadFileTypeChecker('sound.wav')).toBe('audio');
    expect(uploadFileTypeChecker('podcast.m4a')).toBe('audio');
  });

  //   it('should identify video files', () => {
  //     expect(uploadFileTypeChecker('video.mp4')).toBe('video');
  //     expect(uploadFileTypeChecker('movie.mov')).toBe('video');
  //   });

  it('should default to video for unknown or no extensions', () => {
    expect(uploadFileTypeChecker('unknown')).toBe('video');
    expect(uploadFileTypeChecker('')).toBe('video');
  });
});

describe('formatBytes', () => {
  it('should format bytes to human readable sizes', () => {
    expect(formatBytes(0)).toBe('0 Bytes');
    expect(formatBytes(1024)).toBe('1kb');
    expect(formatBytes(1024 * 1024)).toBe('1mb');
    expect(formatBytes(1024 * 1024 * 1024)).toBe('1gb');
  });

  it('should handle decimal places correctly', () => {
    expect(formatBytes(1536)).toBe('1.5kb'); // 1.5 KB
    expect(formatBytes(1024 * 1024 * 1.5)).toBe('1.5mb'); // 1.5 MB
  });

  it('should handle invalid input', () => {
    expect(formatBytes(0)).toBe('0 Bytes');
    expect(formatBytes(NaN)).toBe('0 Bytes');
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
