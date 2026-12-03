import { describe, expect, it } from 'vitest';
import { normalizeYouTubeInput, parseYouTubeUrl } from '../lib/youtube';
import { INITIAL_SETTINGS } from '../lib/mockData';
import { isValidSettings } from '../worker/validation';

describe('parseYouTubeUrl', () => {
  it('parses standard watch URLs and strips extra query params safely', () => {
    const res = parseYouTubeUrl('https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=42s');
    expect(res.isValid).toBe(true);
    expect(res.videoId).toBe('dQw4w9WgXcQ');
    expect(res.watchUrl).toBe('https://www.youtube.com/watch?v=dQw4w9WgXcQ');
    expect(res.thumbnailUrl).toBe('https://i.ytimg.com/vi/dQw4w9WgXcQ/hqdefault.jpg');
  });

  it('parses short youtu.be, shorts, music, and live links', () => {
    expect(parseYouTubeUrl('https://youtu.be/jfKfPfyJRdk?si=abc123').videoId).toBe('jfKfPfyJRdk');
    expect(parseYouTubeUrl('https://www.youtube.com/shorts/aqz-KE-bpKQ').videoId).toBe('aqz-KE-bpKQ');
    expect(parseYouTubeUrl('https://music.youtube.com/watch?v=5qap5aO4i9A').videoId).toBe('5qap5aO4i9A');
    expect(parseYouTubeUrl('https://www.youtube.com/live/4xDzrJKXOOY').videoId).toBe('4xDzrJKXOOY');
  });

  it('parses playlist URLs with or without a video ID', () => {
    const res = parseYouTubeUrl('https://www.youtube.com/playlist?list=PLFgquLnL59alCl_2TQvOiD5Vgm1hCaGSI');
    expect(res.isValid).toBe(true);
    expect(res.videoId).toBeNull();
    expect(res.playlistId).toBe('PLFgquLnL59alCl_2TQvOiD5Vgm1hCaGSI');
  });

  it('rejects non-YouTube or unsafe URLs', () => {
    expect(parseYouTubeUrl('').isValid).toBe(false);
    expect(parseYouTubeUrl('https://example.com/watch?v=dQw4w9WgXcQ').isValid).toBe(false);
    expect(parseYouTubeUrl('javascript:alert(1)').isValid).toBe(false);
  });

  it('normalizes scheme-less YouTube links', () => {
    expect(normalizeYouTubeInput('youtu.be/jfKfPfyJRdk')).toBe('https://youtu.be/jfKfPfyJRdk');
    expect(normalizeYouTubeInput('  ')).toBe('');
  });
});

describe('settings validation for bgmYoutubeUrl and bgmTitle', () => {
  it('accepts valid YouTube music settings and rejects unsafe protocols', () => {
    expect(
      isValidSettings({
        ...INITIAL_SETTINGS,
        bgmYoutubeUrl: 'https://youtu.be/jfKfPfyJRdk',
        bgmTitle: 'Lofi Study Beats',
      })
    ).toBe(true);

    expect(
      isValidSettings({
        ...INITIAL_SETTINGS,
        bgmYoutubeUrl: 'javascript:alert(1)',
      })
    ).toBe(false);
  });
});
