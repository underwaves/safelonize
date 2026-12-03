import React, { useEffect, useId, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useShopData } from '../../lib/useShopData';
import {
  fetchYouTubeTitle,
  loadYouTubeIframeApi,
  parseYouTubeUrl,
  type YtPlayerInstance,
} from '../../lib/youtube';

/** Floating bottom-left YouTube BGM player configured from Admin Settings. */
export const MusicPlayerWidget: React.FC = () => {
  const { settings, isAdmin } = useShopData();
  const volumeId = useId();

  const [isOpen, setIsOpen] = useState(false);
  const [fetchedTitle, setFetchedTitle] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isBuffering, setIsBuffering] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const [isLoop, setIsLoop] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(60);
  const [needsGestureUnmute, setNeedsGestureUnmute] = useState(false);
  const [playerError, setPlayerError] = useState<string | null>(null);

  const playerHostRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<YtPlayerInstance | null>(null);
  const userPausedRef = useRef(false);
  const isLoopRef = useRef(isLoop);
  const volumeRef = useRef(volume);
  const isMutedRef = useRef(isMuted);

  useEffect(() => {
    isLoopRef.current = isLoop;
  }, [isLoop]);

  useEffect(() => {
    volumeRef.current = volume;
  }, [volume]);

  useEffect(() => {
    isMutedRef.current = isMuted;
  }, [isMuted]);

  const activeRawUrl = (settings.bgmYoutubeUrl || '').trim();
  const parsedTrack = parseYouTubeUrl(activeRawUrl);
  const trackKey = parsedTrack.isValid
    ? `${parsedTrack.videoId || ''}:${parsedTrack.playlistId || ''}`
    : '';

  // Close popover on Escape
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen]);

  // Fetch YouTube video title via oEmbed when store track changes and no custom title was saved
  useEffect(() => {
    const watchUrl = parsedTrack.watchUrl;
    if (!watchUrl || settings.bgmTitle?.trim()) return;

    const controller = new AbortController();
    fetchYouTubeTitle(watchUrl, controller.signal).then((title) => {
      if (!controller.signal.aborted && title) {
        setFetchedTitle(title);
      }
    });

    return () => controller.abort();
  }, [parsedTrack.watchUrl, settings.bgmTitle]);

  // Unlock unmuted audio automatically on the customer's first interaction when autoplay was restricted
  useEffect(() => {
    if (!needsGestureUnmute) return;

    const unlockPlayback = () => {
      const player = playerRef.current;
      if (!player || userPausedRef.current) {
        setNeedsGestureUnmute(false);
        return;
      }
      if (!isMutedRef.current) {
        player.unMute();
        player.setVolume(volumeRef.current);
      }
      player.playVideo();
      setNeedsGestureUnmute(false);
    };

    window.addEventListener('pointerdown', unlockPlayback, { once: true, capture: true });
    window.addEventListener('touchstart', unlockPlayback, { once: true, capture: true });
    window.addEventListener('keydown', unlockPlayback, { once: true, capture: true });

    return () => {
      window.removeEventListener('pointerdown', unlockPlayback, { capture: true });
      window.removeEventListener('touchstart', unlockPlayback, { capture: true });
      window.removeEventListener('keydown', unlockPlayback, { capture: true });
    };
  }, [needsGestureUnmute]);

  // Initialize / recreate YouTube IFrame Player with instant autoplay on site load
  useEffect(() => {
    const host = playerHostRef.current;
    if (!host || !trackKey) return;

    let cancelled = false;
    let autoplayCheckTimer: number | null = null;
    let startedPlayback = false;
    userPausedRef.current = false;

    host.replaceChildren();
    const mountNode = document.createElement('div');
    host.appendChild(mountNode);

    loadYouTubeIframeApi()
      .then((YT) => {
        if (cancelled) return;

        const playerVars: Record<string, string | number> = {
          autoplay: 1,
          controls: 1,
          playsinline: 1,
          rel: 0,
          modestbranding: 1,
          origin: window.location.origin,
        };

        if (parsedTrack.playlistId) {
          playerVars.listType = 'playlist';
          playerVars.list = parsedTrack.playlistId;
        }

        const instance = new YT.Player(mountNode, {
          width: '100%',
          height: '100%',
          videoId: parsedTrack.videoId || undefined,
          playerVars,
          events: {
            onReady: (event) => {
              if (cancelled) return;
              setIsReady(true);
              setPlayerError(null);
              event.target.setVolume(volumeRef.current);
              if (isMutedRef.current) {
                event.target.mute();
              } else {
                event.target.unMute();
              }
              event.target.playVideo();

              // Fallback when strict browsers block unmuted autoplay before user interaction
              autoplayCheckTimer = window.setTimeout(() => {
                if (cancelled || startedPlayback || userPausedRef.current) return;
                event.target.mute();
                event.target.playVideo();
                setNeedsGestureUnmute(true);
              }, 900);
            },
            onStateChange: (event) => {
              if (cancelled) return;
              // YouTube PlayerState: -1 unstarted, 0 ended, 1 playing, 2 paused, 3 buffering, 5 cued
              if (event.data === 1) {
                startedPlayback = true;
                setIsPlaying(true);
                setIsBuffering(false);
                setPlayerError(null);
                if (event.target.isMuted?.() && !isMutedRef.current) {
                  setNeedsGestureUnmute(true);
                } else {
                  setNeedsGestureUnmute(false);
                }
              } else if (event.data === 2 || event.data === 5) {
                setIsPlaying(false);
                setIsBuffering(false);
              } else if (event.data === 3) {
                startedPlayback = true;
                setIsBuffering(true);
              } else if (event.data === 0) {
                setIsPlaying(false);
                setIsBuffering(false);
                if (isLoopRef.current) {
                  event.target.playVideo();
                }
              }
            },
            onError: (event) => {
              if (cancelled) return;
              setIsPlaying(false);
              setIsBuffering(false);
              setNeedsGestureUnmute(false);
              const code = event.data;
              if (code === 101 || code === 150) {
                setPlayerError('เพลงนี้เจ้าของช่อง YouTube ไม่อนุญาตให้เล่นฝังนอกเว็บค่ะ');
              } else {
                setPlayerError('ไม่สามารถโหลดเพลงจากลิงก์ YouTube นี้ได้ค่ะ');
              }
            },
          },
        });

        playerRef.current = instance;
      })
      .catch(() => {
        if (!cancelled) {
          setPlayerError('โหลดตัวเล่น YouTube ไม่สำเร็จ กรุณารีเฟรชหน้าเว็บค่ะ');
        }
      });

    return () => {
      cancelled = true;
      if (autoplayCheckTimer !== null) {
        window.clearTimeout(autoplayCheckTimer);
      }
      setIsReady(false);
      setIsPlaying(false);
      setIsBuffering(false);
      setNeedsGestureUnmute(false);
      if (playerRef.current) {
        try {
          playerRef.current.destroy();
        } catch {
          // Ignore destroy cleanup errors
        }
        playerRef.current = null;
      }
    };
  }, [trackKey, parsedTrack.videoId, parsedTrack.playlistId]);

  const displayTitle =
    settings.bgmTitle?.trim() ||
    fetchedTitle ||
    (parsedTrack.isValid ? 'เพลงประกอบร้าน safelonize' : 'ยังไม่ได้ตั้งค่าเพลงร้าน');

  const handleTogglePlay = () => {
    const player = playerRef.current;
    if (!parsedTrack.isValid) {
      setIsOpen(true);
      return;
    }
    if (!player || !isReady) {
      setIsBuffering(true);
      return;
    }
    if (isPlaying) {
      userPausedRef.current = true;
      setNeedsGestureUnmute(false);
      player.pauseVideo();
    } else {
      userPausedRef.current = false;
      setNeedsGestureUnmute(false);
      if (!isMuted) {
        player.unMute();
        player.setVolume(volume);
      }
      player.playVideo();
    }
  };

  const handleVolumeChange = (nextVolume: number) => {
    setVolume(nextVolume);
    setNeedsGestureUnmute(false);
    if (nextVolume > 0 && isMuted) {
      setIsMuted(false);
      playerRef.current?.unMute();
    }
    playerRef.current?.setVolume(nextVolume);
  };

  const handleToggleMute = () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    setNeedsGestureUnmute(false);
    if (nextMuted) {
      playerRef.current?.mute();
    } else {
      playerRef.current?.unMute();
      playerRef.current?.setVolume(volume);
    }
  };

  const handleManualUnmuteTap = () => {
    const player = playerRef.current;
    userPausedRef.current = false;
    setNeedsGestureUnmute(false);
    if (!player) return;
    if (!isMuted) {
      player.unMute();
      player.setVolume(volume);
    }
    player.playVideo();
  };

  return (
    <>
      {isOpen && (
        <button
          type="button"
          onClick={() => setIsOpen(false)}
          aria-label="ปิดหน้าต่างเครื่องเล่นเพลง"
          className="fixed inset-0 z-30 w-full h-full bg-pastel-text-main/15 backdrop-blur-[1px] border-0 p-0 cursor-pointer"
        />
      )}

      <div className="fixed bottom-4 left-4 z-40 flex flex-col items-start gap-2">
        {/* Keep YouTube container mounted in viewport while collapsed so music continues uninterrupted */}
        <div
          id="music-player-popover"
          role={isOpen ? 'dialog' : undefined}
          aria-label={isOpen ? 'เครื่องเล่นเพลงร้าน safelonize' : undefined}
          aria-hidden={!isOpen}
          className={
            isOpen
              ? 'animate-mascot-menu-in origin-bottom-left w-72 sm:w-80 max-w-[calc(100vw-2rem)] bg-white/95 backdrop-blur-md border-2 border-pastel-pink-300 rounded-3xl shadow-fluffy p-3.5 mb-1'
              : 'fixed bottom-4 left-4 w-[180px] h-[101px] opacity-0 pointer-events-none overflow-hidden -z-10'
          }
        >
          {/* Header */}
          <div className="flex items-center justify-between gap-2 pb-2 mb-2.5 border-b border-pastel-pink-100">
            <div className="flex items-center gap-1.5 min-w-0">
              <span aria-hidden="true" className="text-base">
                🎵
              </span>
              <span className="text-xs font-cute font-bold text-pastel-text-main truncate">
                เพลงประกอบร้าน safelonize
              </span>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="ปิดเครื่องเล่นเพลง"
              className="min-w-[34px] min-h-[34px] rounded-full bg-pastel-pink-50 hover:bg-pastel-pink-200 text-pastel-text-main text-xs font-bold flex items-center justify-center shrink-0 cursor-pointer"
            >
              ✕
            </button>
          </div>

          {/* Embedded YouTube Player Frame */}
          {parsedTrack.isValid ? (
            <div className="relative w-full aspect-video rounded-2xl overflow-hidden bg-pastel-pink-100 border border-pastel-pink-200 mb-3 shadow-2xs">
              <div ref={playerHostRef} className="w-full h-full" />
            </div>
          ) : (
            <div className="rounded-2xl bg-pastel-pink-50/80 border border-dashed border-pastel-pink-300 p-4 text-center space-y-2">
              <div className="text-2xl" aria-hidden="true">
                🎧
              </div>
              <p className="font-cute font-bold text-xs text-pastel-text-main">
                ยังไม่ได้ตั้งค่าเพลงประจำร้านค่ะ
              </p>
              <p className="font-body text-[11px] text-pastel-text-muted leading-relaxed">
                เจ้าของร้านสามารถใส่ลิงก์ YouTube ได้ที่ระบบหลังบ้าน (ตั้งค่าร้าน) เพื่อให้เพลงเล่นอัตโนมัติทันทีที่ลูกค้าเปิดเว็บ
              </p>
              <Link
                to={isAdmin ? '/admin/dashboard' : '/admin'}
                onClick={() => setIsOpen(false)}
                className="inline-flex items-center justify-center min-h-[36px] px-3.5 py-1.5 rounded-full bg-pastel-pink-200 hover:bg-pastel-pink-300 text-pastel-text-main text-xs font-cute font-bold border border-pastel-pink-300 transition-colors"
              >
                ⚙️ {isAdmin ? 'ไปตั้งค่าเพลงในหลังบ้าน' : 'เข้าสู่ระบบหลังบ้านเพื่อตั้งเพลง'}
              </Link>
            </div>
          )}

          {/* Now Playing Info & Transport Controls */}
          {parsedTrack.isValid && (
            <div className="space-y-2.5">
              <div className="flex items-center gap-2.5 bg-pastel-cream-100/80 px-3 py-2 rounded-2xl border border-pastel-pink-200">
                <div
                  className={`w-9 h-9 rounded-full overflow-hidden border-2 border-white shadow-xs shrink-0 bg-pastel-pink-200 flex items-center justify-center ${
                    isPlaying ? 'animate-spin' : ''
                  }`}
                  style={isPlaying ? { animationDuration: '6s' } : undefined}
                >
                  {parsedTrack.thumbnailUrl ? (
                    <img
                      src={parsedTrack.thumbnailUrl}
                      alt=""
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span aria-hidden="true" className="text-sm">
                      💿
                    </span>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-cute font-bold text-xs text-pastel-text-main truncate">
                    {displayTitle}
                  </p>
                  <p className="font-body text-[11px] text-pastel-text-muted">
                    {needsGestureUnmute
                      ? 'กำลังเล่นแบบปิดเสียงอยู่ แตะเปิดเสียงได้เลยค่ะ'
                      : isBuffering
                      ? 'กำลังโหลดเสียงเพลง...'
                      : isPlaying
                      ? 'กำลังเล่นอยู่ ♡ (พับจอฟังต่อได้)'
                      : 'หยุดชั่วคราว'}
                  </p>
                </div>
              </div>

              {needsGestureUnmute && (
                <button
                  type="button"
                  onClick={handleManualUnmuteTap}
                  className="w-full min-h-[38px] px-3 py-1.5 rounded-full bg-pastel-yellow-200 hover:bg-pastel-yellow-300 border border-pastel-yellow-300 text-xs font-cute font-bold text-pastel-text-main flex items-center justify-center gap-1.5 shadow-2xs cursor-pointer"
                >
                  <span aria-hidden="true">🔊</span>
                  <span>แตะเพื่อเปิดเสียงเพลง ♡</span>
                </button>
              )}

              {playerError && (
                <p
                  role="alert"
                  className="text-[11px] font-cute font-bold text-rose-800 bg-rose-50 border border-rose-200 rounded-xl px-2.5 py-1.5"
                >
                  ⚠️ {playerError}
                </p>
              )}

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleTogglePlay}
                  className="flex-1 min-h-[38px] px-3 py-1.5 rounded-full bg-pastel-pink-600 hover:bg-pastel-pink-700 text-white text-xs font-cute font-bold shadow-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <span aria-hidden="true">{isPlaying ? '⏸' : '▶'}</span>
                  <span>{isPlaying ? 'หยุดชั่วคราว' : 'เล่นเพลง'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setIsLoop((prev) => !prev)}
                  aria-pressed={isLoop}
                  title="เปิด/ปิด เล่นวนซ้ำ"
                  className={`min-h-[38px] px-2.5 py-1.5 rounded-full text-xs font-cute font-bold border transition-colors cursor-pointer ${
                    isLoop
                      ? 'bg-pastel-pink-200 border-pastel-pink-300 text-pastel-text-main'
                      : 'bg-white border-pastel-pink-200 text-pastel-text-muted hover:bg-pastel-pink-50'
                  }`}
                >
                  🔁 วน
                </button>

                <button
                  type="button"
                  onClick={handleToggleMute}
                  aria-label={isMuted ? 'เปิดเสียง' : 'ปิดเสียง'}
                  className="min-w-[38px] min-h-[38px] rounded-full bg-white hover:bg-pastel-pink-50 border border-pastel-pink-200 text-sm flex items-center justify-center cursor-pointer"
                >
                  {isMuted || volume === 0 ? '🔇' : '🔊'}
                </button>
              </div>

              <div className="flex items-center gap-2 px-1">
                <label
                  htmlFor={volumeId}
                  className="text-[11px] font-cute font-bold text-pastel-text-muted shrink-0"
                >
                  ระดับเสียง
                </label>
                <input
                  id={volumeId}
                  type="range"
                  min={0}
                  max={100}
                  value={isMuted ? 0 : volume}
                  onChange={(e) => handleVolumeChange(Number(e.target.value))}
                  className="w-full accent-pastel-pink-600 cursor-pointer"
                />
                <span className="text-[11px] font-cute font-bold text-pastel-text-main w-7 text-right">
                  {isMuted ? 0 : volume}%
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Floating Trigger Button at Bottom-Left */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setIsOpen((prev) => !prev)}
            aria-expanded={isOpen}
            aria-controls="music-player-popover"
            aria-label={isOpen ? 'ซ่อนเครื่องเล่นเพลง YouTube' : 'เปิดเครื่องเล่นเพลง YouTube'}
            title="เพลงประกอบร้าน YouTube 🎵"
            className={`relative w-14 h-14 rounded-full bg-white/95 backdrop-blur-sm border-2 shadow-fluffy flex items-center justify-center cursor-pointer transition-all duration-200 hover:scale-110 hover:-translate-y-0.5 active:scale-95 ${
              isOpen
                ? 'border-pastel-pink-600 ring-2 ring-pastel-pink-200'
                : isPlaying
                ? 'border-pastel-pink-400 shadow-[0_8px_20px_-4px_rgba(255,143,184,0.55)]'
                : 'border-pastel-pink-200'
            }`}
          >
            {isPlaying && !isOpen && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-full border-2 border-pastel-pink-300 animate-ping opacity-35"
              />
            )}
            <div
              className={`relative z-10 w-10 h-10 rounded-full overflow-hidden flex items-center justify-center bg-gradient-to-tr from-pastel-pink-100 to-pastel-cream-100 border border-pastel-pink-200 ${
                isPlaying ? 'animate-spin' : ''
              }`}
              style={isPlaying ? { animationDuration: '5s' } : undefined}
            >
              {parsedTrack.thumbnailUrl ? (
                <img
                  src={parsedTrack.thumbnailUrl}
                  alt=""
                  className="w-full h-full object-cover"
                />
              ) : (
                <span aria-hidden="true" className="text-xl">
                  🎵
                </span>
              )}
            </div>

            <span
              aria-hidden="true"
              className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-full bg-pastel-pink-600 text-white border-2 border-white text-[10px] leading-none font-cute font-bold whitespace-nowrap shadow-xs"
            >
              {isOpen ? '✕ ปิด' : isPlaying ? '❚❚ เล่นอยู่' : '♪ เพลง'}
            </span>
          </button>

          {parsedTrack.isValid && !isOpen && needsGestureUnmute && (
            <button
              type="button"
              onClick={handleManualUnmuteTap}
              className="inline-flex items-center gap-1 min-h-[36px] px-3 py-1 rounded-full bg-pastel-yellow-200 hover:bg-pastel-yellow-300 border-2 border-white shadow-fluffy text-[11px] font-cute font-bold text-pastel-text-main cursor-pointer animate-bounce-soft whitespace-nowrap"
            >
              <span aria-hidden="true">🔊</span>
              <span>เปิดเสียงเพลง</span>
            </button>
          )}

          {/* Direct Play/Pause Pill on Wide Desktop (>= xl) where horizontal margin is generous */}
          {parsedTrack.isValid && !isOpen && !needsGestureUnmute && (
            <button
              type="button"
              onClick={handleTogglePlay}
              className="group hidden xl:inline-flex items-center gap-2 min-h-[40px] max-w-[195px] px-3.5 py-1.5 rounded-full bg-white/95 backdrop-blur-md border-2 border-b-[3px] active:border-b-2 border-pastel-pink-200 hover:border-pastel-pink-300 hover:-translate-y-0.5 active:scale-95 shadow-fluffy text-xs font-cute font-bold text-pastel-text-main cursor-pointer transition-all duration-200"
              title={isPlaying ? 'หยุดเพลงชั่วคราว' : 'เล่นเพลง'}
            >
              <span aria-hidden="true" className="text-pastel-pink-600 shrink-0 transition-transform duration-200 group-hover:scale-125">
                {isPlaying ? '⏸' : '▶'}
              </span>
              <span className="truncate">{displayTitle}</span>
              {isPlaying && (
                <span aria-hidden="true" className="inline-flex items-end gap-0.5 h-3 shrink-0">
                  <span className="w-0.5 h-1.5 bg-pastel-pink-600 rounded-full animate-bounce" />
                  <span className="w-0.5 h-3 bg-pastel-pink-400 rounded-full animate-bounce" style={{ animationDelay: '120ms' }} />
                  <span className="w-0.5 h-2 bg-pastel-pink-600 rounded-full animate-bounce" style={{ animationDelay: '240ms' }} />
                </span>
              )}
            </button>
          )}
        </div>
      </div>
    </>
  );
};
