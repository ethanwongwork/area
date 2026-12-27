// Video player: a native video with Area's own controls over it (docs/specs/video-player.md; survey
// docs/research/video-player-2026-10-17.md). Play, the scrubber, the time, mute with its volume, then captions, picture in
// picture and full screen when the video and the browser offer them; a round play before the first play. The controls
// hide 2 s after the last movement while playing, never while paused or while focus is inside.
import { ratioOf } from "./number-math.ts";
import { forwardRef, useCallback, useEffect, useRef, useState } from "react";
import { useMergedRefs } from "./merge-refs.ts";
import type { CSSProperties, KeyboardEvent, ReactNode, SyntheticEvent, VideoHTMLAttributes } from "react";
import { videoPlayerVariants, type VariantProps, MANIFESTS } from "../variants.ts";
import { useAnnouncement } from "./announce.ts";
import { Glyph } from "./Glyph.tsx";
import { Kbd } from "./Kbd.tsx";
import { Tooltip } from "./Tooltip.tsx";
import { Button } from "./Button.tsx";
import { MEDIA_IDLE } from "./timing.ts";

type VideoPlayerVariants = VariantProps<typeof MANIFESTS.videoPlayer>;

export interface VideoPlayerLabels {
  play: string;
  pause: string;
  mute: string;
  unmute: string;
  captions: string;
  /** Captions' name while the video has no track. */
  noCaptions: string;
  pictureInPicture: string;
  exitPictureInPicture: string;
  fullScreen: string;
  exitFullScreen: string;
  /** Back and forward 10 seconds. */
  back: string;
  forward: string;
  seek: string;
  volume: string;
  /** Shown and announced when the video can't load. */
  failed: string;
  /** A time in words, from its seconds ("1 minute 5 seconds"). */
  time: (seconds: number) => string;
  /** What the track says, from its two times in words ("5 seconds of 1 minute"). */
  position: (time: string, duration: string) => string;
  /** The time left, in words. */
  remaining: (time: string) => string;
  /** What the volume slider says, from its level (0 to 100). */
  level: (percent: number, muted: boolean) => string;
}

export interface VideoPlayerProps extends Omit<VideoHTMLAttributes<HTMLVideoElement>, "controls"> {
  /** Names the player for assistive tech: the video's title. */
  label: string;
  /**
   * `bar` (default): the track across the foot and the buttons below it in glass pills. `floating`: a frosted
   * controller panel over the video. `minimal`: one round play / pause, for ambient loops.
   */
  layout?: VideoPlayerVariants["layout"];
  /** `auto` (default): the controls hide while the video plays and nothing moves. `always`: they stay. */
  controls?: VideoPlayerVariants["controls"];
  /** The player's own words, to translate them: each control's name, what the sliders say, and the notice a video that fails to load shows. */
  labels?: Partial<VideoPlayerLabels>;
  /** Caption and subtitle tracks (`<track>` elements). */
  children?: ReactNode;
  /** Props for the outer element (the group that holds the video and its controls). A handler here, or `onClick` and
   *  `onDoubleClick` on the video, runs before the player's own; preventing the event skips the player's. */
  rootProps?: React.HTMLAttributes<HTMLDivElement>;
}

/* spec: idle hide after 2000 ms while playing (Plyr, Video.js, Vidstack, Media Chrome). */
const IDLE = MEDIA_IDLE;

/** The host's handler first; Area's own unless the host prevented the event. */
const after = <E extends SyntheticEvent>(host: ((event: E) => void) | undefined, own: ((event: E) => void) | undefined) => (event: E) => { host?.(event); if (!event.defaultPrevented) own?.(event); };

const clock = (seconds: number) => {
  if (!Number.isFinite(seconds)) seconds = 0;
  const s = Math.floor(seconds % 60), m = Math.floor(seconds / 60) % 60, h = Math.floor(seconds / 3600);
  return h ? `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}` : `${m}:${String(s).padStart(2, "0")}`;
};
const spoken = (seconds: number) => {
  const m = Math.floor(seconds / 60), s = Math.floor(seconds % 60);
  return [m ? `${m} minute${m === 1 ? "" : "s"}` : "", `${s} second${s === 1 ? "" : "s"}`].filter(Boolean).join(" ");
};

const LABELS: VideoPlayerLabels = {
  play: "Play", pause: "Pause", mute: "Mute", unmute: "Unmute", captions: "Captions", noCaptions: "No captions",
  pictureInPicture: "Picture in picture", exitPictureInPicture: "Exit picture in picture", fullScreen: "Full screen", exitFullScreen: "Exit full screen",
  back: "Back 10 seconds", forward: "Forward 10 seconds", seek: "Seek", volume: "Volume", failed: "Couldn't load the video",
  time: spoken,
  position: (time, duration) => `${time} of ${duration}`,
  remaining: time => `${time} remaining`,
  level: (percent, muted) => muted ? `Muted, ${percent}% volume` : `${percent}% volume`,
};

export const VideoPlayer = /* @__PURE__ */ forwardRef<HTMLVideoElement, VideoPlayerProps>(function VideoPlayer(
  { label, labels, layout, controls, className, children, rootProps, style, ...video },
  ref,
) {
  const words = { ...LABELS, ...labels };
  const root = useRef<HTMLDivElement | null>(null);
  const media = useRef<HTMLVideoElement | null>(null);
  const mergedRef = useMergedRefs(media, ref);
  const [started, setStarted] = useState(Boolean(video.autoPlay));
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [loaded, setLoaded] = useState(0);
  const [volume, setVolume] = useState(1);
  const [muted, setMuted] = useState(Boolean(video.muted));
  const [captions, setCaptions] = useState(false);
  const [hasTracks, setHasTracks] = useState(false);
  const [pip, setPip] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [failed, setFailed] = useState(false);
  const [idle, setIdle] = useState(false);
  // The volume slider opens with a mouse over mute (YouTube); touch and keyboard reach it by focus.
  const [volumeOpen, setVolumeOpen] = useState(false);
  // Read after mount, so the server's markup and the first client render agree.
  const [pipSupported, setPipSupported] = useState(false);
  useEffect(() => setPipSupported(Boolean(document.pictureInPictureEnabled)), []);
  const timer = useRef(0);
  // The first play takes the round button away: focus goes to Play / Pause after a key, and to the player after a pointer,
  // where the player's keys work and the controls may still hide (SF-48).
  const pressed = useRef<"key" | "pointer" | null>(null);
  useEffect(() => {
    if (!(started || failed) || !pressed.current) return;
    const active = document.activeElement;
    if (!active || active === document.body) ((pressed.current === "key" ? root.current?.querySelector<HTMLElement>("[data-control='play']") : null) ?? root.current)?.focus({ preventScroll: true });
    pressed.current = null;
  }, [started, failed]);

  // Idle: hide the controls after 2 s without movement while playing; never while paused or while focus is inside.
  const wake = useCallback(() => {
    setIdle(false);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      const node = root.current, el = media.current;
      if (!node || !el || el.paused || node.contains(document.activeElement) && document.activeElement !== node) return;
      setIdle(true);
    }, IDLE);
  }, []);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  useEffect(() => {
    const el = media.current;
    if (!el) return;
    const sync = () => {
      setPlaying(!el.paused);
      setTime(el.currentTime);
      setDuration(Number.isFinite(el.duration) ? el.duration : 0);
      setVolume(el.volume);
      setMuted(el.muted);
      const end = el.buffered.length ? el.buffered.end(el.buffered.length - 1) : 0;
      setLoaded(el.duration ? end / el.duration : 0);
      setHasTracks(el.textTracks.length > 0);
      setCaptions([...el.textTracks].some(track => track.mode === "showing"));
    };
    const events = ["play", "pause", "timeupdate", "durationchange", "loadedmetadata", "volumechange", "progress", "ended"];
    events.forEach(name => el.addEventListener(name, sync));
    // A recording (MediaRecorder, a screen capture) may carry no duration: seek far past the end once so the browser
    // finds it, then return to the start.
    let probing = false;
    const probe = () => {
      if (el.duration !== Infinity || probing) return;
      probing = true;
      const done = () => { el.removeEventListener("durationchange", done); if (Number.isFinite(el.duration)) { el.currentTime = 0; probing = false; sync(); } };
      el.addEventListener("durationchange", done);
      el.currentTime = Number.MAX_SAFE_INTEGER;
    };
    el.addEventListener("loadedmetadata", probe);
    const onPlay = () => { setStarted(true); wake(); };
    const onPause = () => { setIdle(false); window.clearTimeout(timer.current); };
    el.addEventListener("play", onPlay);
    el.addEventListener("pause", onPause);
    const onPip = () => setPip(document.pictureInPictureElement === el);
    el.addEventListener("enterpictureinpicture", onPip);
    el.addEventListener("leavepictureinpicture", onPip);
    const onFullscreen = () => setFullscreen(document.fullscreenElement === root.current);
    document.addEventListener("fullscreenchange", onFullscreen);
    // A source that can't load says so (CD-22): the video's own error, or, with `<source>` children, the last one's, which
    // fires on it and does not bubble, and leaves the video with no source. A caption track's error leaves both alone.
    const check = () => {
      const now = el.error !== null || el.networkState === el.NETWORK_NO_SOURCE;
      // Its controls leave with it, so focus inside goes to the player.
      if (now && root.current !== document.activeElement && root.current?.contains(document.activeElement)) pressed.current = "pointer";
      setFailed(now);
    };
    let checking = window.setTimeout(check); // one that failed before this mounted
    const onError = () => { window.clearTimeout(checking); checking = window.setTimeout(check); };
    const onLoad = () => setFailed(false);
    el.addEventListener("error", onError, true);
    el.addEventListener("loadstart", onLoad);
    el.addEventListener("loadedmetadata", onLoad);
    sync();
    if (el.readyState >= 1) probe();
    return () => {
      window.clearTimeout(checking);
      el.removeEventListener("error", onError, true);
      el.removeEventListener("loadstart", onLoad);
      el.removeEventListener("loadedmetadata", onLoad);
      events.forEach(name => el.removeEventListener(name, sync));
      el.removeEventListener("loadedmetadata", probe);
      el.removeEventListener("play", onPlay);
      el.removeEventListener("pause", onPause);
      el.removeEventListener("enterpictureinpicture", onPip);
      el.removeEventListener("leavepictureinpicture", onPip);
      document.removeEventListener("fullscreenchange", onFullscreen);
    };
  }, [wake]);

  useAnnouncement(failed ? words.failed : null);

  const el = () => media.current;
  const toggle = () => { const v = el(); if (!v) return; if (v.paused) void v.play().catch(() => {}); else v.pause(); };
  const seek = (to: number) => { const v = el(); if (v && Number.isFinite(v.duration)) v.currentTime = Math.min(Math.max(0, to), v.duration); };
  const setLevel = (to: number) => { const v = el(); if (!v) return; v.volume = Math.min(Math.max(0, to), 1); v.muted = v.volume === 0; };
  const toggleMute = () => { const v = el(); if (v) v.muted = !v.muted; };
  const toggleCaptions = () => {
    const v = el(); if (!v || !v.textTracks.length) return;
    const on = ![...v.textTracks].some(track => track.mode === "showing");
    [...v.textTracks].forEach((track, index) => { track.mode = on && index === 0 ? "showing" : "disabled"; });
    setCaptions(on);
  };
  const togglePip = () => { const v = el(); if (!v) return; if (document.pictureInPictureElement) void document.exitPictureInPicture(); else void v.requestPictureInPicture?.().catch(() => {}); };
  const toggleFullscreen = () => { const node = root.current; if (!node) return; if (document.fullscreenElement) void document.exitFullscreen(); else void node.requestFullscreen?.().catch(() => {}); };

  // Keyboard (YouTube, Vidstack, Plyr): Space / K play, ← → 5 s, J / L 10 s, ↑ ↓ volume 5%, M mute, F full screen,
  // C captions, I picture in picture, 0–9 a tenth of the way, Home / End. Keys a focused range or button handles stay its own.
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    wake();
    const v = el(); if (!v || event.metaKey || event.ctrlKey || event.altKey) return;
    const target = event.target as HTMLElement;
    const onRange = target.matches("input[type=range]"), onButton = target.matches("button");
    const key = event.key.toLowerCase();
    const run = (fn: () => void) => { event.preventDefault(); fn(); };
    if (key === "k" || (key === " " && !onButton)) return run(toggle);
    if (onRange) return;
    if (key === "arrowleft") return run(() => seek(v.currentTime - 5));
    if (key === "arrowright") return run(() => seek(v.currentTime + 5));
    if (key === "j") return run(() => seek(v.currentTime - 10));
    if (key === "l") return run(() => seek(v.currentTime + 10));
    if (key === "arrowup") return run(() => setLevel(v.volume + 0.05));
    if (key === "arrowdown") return run(() => setLevel(v.volume - 0.05));
    if (key === "m") return run(toggleMute);
    if (key === "f") return run(toggleFullscreen);
    if (key === "c") return run(toggleCaptions);
    if (key === "i" && pipSupported) return run(togglePip);
    if (key === "home") return run(() => seek(0));
    if (key === "end") return run(() => seek(v.duration));
    if (/^[0-9]$/.test(key)) return run(() => seek(v.duration * Number(key) / 10));
  };

  const played = ratioOf(time, duration) * 100;
  const rangeStyle = (fill: number, buffer = 0) => ({ "--_played": `${fill}%`, "--_loaded": `${buffer * 100}%` }) as CSSProperties;
  const shape = layout ?? "bar";
  const part = videoPlayerVariants.element;
  // Each button names its action in an Area Tooltip with its key (Loom, YouTube); the label is its accessible name, so
  // the tooltip does not describe it again.
  // The buttons are Area's own ghost icon-only Buttons (their hover, press, selected and focus paint) in every layout,
  // in Area's dark scheme over the video. `role` names the part (skip, optional) for the narrow layout; `pressed` makes a
  // toggle.
  type Extra = { role?: "skip" | "optional"; pressed?: boolean; disabled?: boolean; control?: string };
  const button = (name: string, label: string, onClick: () => void, glyph: ReactNode, extra: Extra = {}, key?: string) => {
    const trigger = (
      <Button variant="ghost" tone="neutral" size="md" iconOnly icon={glyph} aria-label={label} onClick={onClick}
        className={extra.role ? part(extra.role) : undefined} selected={extra.pressed} disabled={extra.disabled} data-control={extra.control} />
    );
    return (
      <Tooltip key={name} describes={false} trigger={trigger}>
        {label}{key ? <>{" "}<Kbd keys={[key]} size="sm" /></> : null}
      </Tooltip>
    );
  };

  // Filled icons in every layout (Apple's and YouTube's transport; the filled variant's body: the speaker's body, not
  // its waves).
  const play = () => button("play", playing ? words.pause : words.play, toggle, <Glyph name={playing ? "pause-filled" : "play-filled"} />, { control: "play" }, "K");
  const seekRange = (
    <input key="seek" type="range" className={part("range")} aria-label={words.seek}
      min={0} max={duration || 0} step="any" value={time} style={rangeStyle(played, loaded)}
      aria-valuetext={words.position(words.time(time), words.time(duration))}
      onChange={event => seek(Number(event.currentTarget.value))} />
  );
  const volumeGroup = (
    <div key="volume" className={part("volume")} data-open={volumeOpen ? "" : undefined} data-muted={muted ? "" : undefined}
      onPointerEnter={event => { if (event.pointerType === "mouse") setVolumeOpen(true); }} onPointerLeave={() => setVolumeOpen(false)}>
      {button("mute", muted || volume === 0 ? words.unmute : words.mute, toggleMute, <Glyph name={muted || volume === 0 ? "volume-off-filled" : "volume-filled"} />, {}, "M")}
      <input type="range" className={part("range")} aria-label={words.volume}
        min={0} max={1} step={0.05} value={volume} style={rangeStyle(volume * 100)}
        aria-valuetext={words.level(Math.round(volume * 100), muted)}
        onChange={event => setLevel(Number(event.currentTarget.value))} />
    </div>
  );
  // Captions shows disabled without a track rather than leaving a gap (round 42).
  const captionsButton = button("captions", hasTracks ? words.captions : words.noCaptions, toggleCaptions, <Glyph name="captions-filled" />,
    { pressed: hasTracks ? captions : undefined, disabled: !hasTracks, role: "optional" }, hasTracks ? "C" : undefined);
  const pipButton = pipSupported ? button("pip", pip ? words.exitPictureInPicture : words.pictureInPicture, togglePip, <Glyph name="picture-in-picture-filled" />, { control: "pip", role: "optional" }, "I") : null;
  const fullscreenButton = button("fullscreen", fullscreen ? words.exitFullScreen : words.fullScreen, toggleFullscreen, <Glyph name={fullscreen ? "minimize" : "maximize"} />, {}, "F");

  // bar: YouTube's (round 56): the track across the width, then pills of glass: play; volume; the time; the rest at the
  // end in one pill. floating: QuickTime's two rows (transport; time, track, time). minimal: no row.
  const controlsRow = shape === "minimal" ? null : shape === "floating" ? (
    <div className={`${part("controls")} ${part("surface")}`}>
      <div className={part("transport")}>
        <div className={`${part("group")} ${part("group")}--start`}>{volumeGroup}</div>
        <div className={`${part("group")} ${part("group")}--center`}>
          {button("back", words.back, () => { const v = el(); if (v) seek(v.currentTime - 10); }, <Glyph name="fast-forward-filled" rotate={180} />, { role: "skip" }, "J")}
          {play()}
          {button("forward", words.forward, () => { const v = el(); if (v) seek(v.currentTime + 10); }, <Glyph name="fast-forward-filled" />, { role: "skip" }, "L")}
        </div>
        <div className={`${part("group")} ${part("group")}--end`}>{captionsButton}{pipButton}{fullscreenButton}</div>
      </div>
      <div className={part("timeline")}>
        <span className={`${part("clock")} ${part("clock")}--start`}>{clock(time)}</span>
        {seekRange}
        {/* Remaining time on the right (Video.js, Plyr; round 42). */}
        <span className={part("clock")}>
          <span aria-hidden="true">−{clock(Math.max(0, duration - time))}</span>
          <span className="area-sr-only">{words.remaining(words.time(Math.max(0, duration - time)))}</span>
        </span>
      </div>
    </div>
  ) : (
    <div className={part("controls")}>
      {seekRange}
      <div className={part("transport")}>
        <div className={`${part("group")} ${part("group")}--start`}>
          <span className={part("surface")}>{play()}</span>
          <span className={part("surface")}>{volumeGroup}</span>
          <span className={`${part("clock")} ${part("surface")}`}><span className={part("clock-text")}>{clock(time)}<span className={part("duration")}> / {clock(duration)}</span></span></span>
        </div>
        <div className={`${part("group")} ${part("group")}--end ${part("surface")}`}>{captionsButton}{pipButton}{fullscreenButton}</div>
      </div>
    </div>
  );

  return (
    <div {...rootProps} ref={root} role="group" aria-label={label} tabIndex={rootProps?.tabIndex ?? 0}
      className={videoPlayerVariants({ layout, controls }, rootProps?.className)}
      data-started={started ? "" : undefined} data-idle={idle && playing ? "" : undefined}
      onPointerMove={after(rootProps?.onPointerMove, wake)} onPointerDown={after(rootProps?.onPointerDown, wake)} onFocus={after(rootProps?.onFocus, wake)} onKeyDown={after(rootProps?.onKeyDown, onKeyDown)}>
      <video {...video} ref={mergedRef} className={[part("media"), className].filter(Boolean).join(" ")}
        style={style} playsInline onClick={after(video.onClick, toggle)} onDoubleClick={after(video.onDoubleClick, shape === "minimal" ? undefined : toggleFullscreen)}>
        {children}
      </video>
      {/* The round play: before the first play in every layout; in minimal it stays as the only control. */}
      {failed ? <p className={`${part("notice")} ${part("surface")}`}>{words.failed}</p> : !started || shape === "minimal" ? (
        <button type="button" className={`${part("start")} ${part("surface")}`} aria-label={playing ? words.pause : words.play} onClick={event => { pressed.current = event.detail === 0 ? "key" : "pointer"; toggle(); }}>
          <Glyph name={playing ? "pause-filled" : "play-filled"} />
        </button>
      ) : null}
      {started && !failed ? controlsRow : null}
    </div>
  );
});

export { videoPlayerVariants };
