import React from "react";
import { AbsoluteFill, Easing, interpolate, Sequence, useCurrentFrame } from "remotion";

import { Clip, type Hide, type TakeName } from "../Clip";
import { Phone, phoneSize } from "../Phone";
import { Backdrop, Grain } from "../Promo";
import { Shears, snip } from "../Shears";
import { clamp, color, ease, font } from "../theme";

/*
 * iOS explainer, about 55 s, 9:16, no sound (the voiceover is added separately; see
 * promo/EXPLAINER.md for the script and timings). One continuous take of the current app
 * on a fresh iPhone: launch, a new account, the home screen, search, a free time across the
 * city, the map, a salon, booking in four steps, and the booking in "Növbələr".
 */
const W = 1080;
const PHONE_W = 640;
const XF = 6; // cross-fade between shots
const BG = "rgb(243, 238, 232)";

/** Demo-build-only bits, never in the App Store app: the demo-server line and the code box. */
const DEMO_NOTE: Hide = { from: 120, to: 262, x: 10, y: 534, w: 370, h: 34, color: BG };
const DEMO_CODE: Hide = { from: 500, to: 610, x: 14, y: 226, w: 362, h: 130, color: BG };

type Shot = { from: number; to: number; rate: number; kicker: string; title: string; hide?: Hide[] };
const TAKE: TakeName = "client";
export const SHOTS: Shot[] = [
  { from: 0, to: 183, rate: 1, kicker: "İndi App Store-da", title: "yazılnow iPhone-da" },
  { from: 183, to: 505, rate: 2.2, kicker: "1 · Hesab", title: "Bir dəqiqəyə hesab yaradın", hide: [DEMO_NOTE] },
  { from: 505, to: 548, rate: 0.9, kicker: "1 · Hesab", title: "E-poçta gələn kodu yazın", hide: [DEMO_CODE] },
  { from: 548, to: 765, rate: 1.1, kicker: "2 · Kəşf edin", title: "Bakının salonları bir yerdə" },
  { from: 765, to: 894, rate: 1, kicker: "2 · Kəşf edin", title: "Xidmət, salon və ya usta axtarın" },
  { from: 894, to: 1068, rate: 1.1, kicker: "2 · Kəşf edin", title: "Boş vaxtı bütün şəhərdə tapın" },
  { from: 1068, to: 1167, rate: 1, kicker: "2 · Kəşf edin", title: "Yaxınlığınızdakılar xəritədə" },
  { from: 1167, to: 1371, rate: 1.2, kicker: "3 · Seçin", title: "Ustalar, qiymətlər, real rəylər" },
  { from: 1371, to: 1665, rate: 1.3, kicker: "4 · Yazılın", title: "Xidmət → usta → vaxt → təsdiq" },
  { from: 1665, to: 1821, rate: 1, kicker: "4 · Yazılın", title: "Növbəniz hazırdır" },
];
const len = (s: Shot) => Math.ceil((s.to - s.from) / s.rate);
export const STARTS = SHOTS.reduce<number[]>((acc, s, i) => [...acc, i === 0 ? 0 : acc[i - 1] + len(SHOTS[i - 1]) - XF], []);
const PHONE_END = STARTS[STARTS.length - 1] + len(SHOTS[SHOTS.length - 1]);
const OUTRO = 120;
export const OUTRO_AT = PHONE_END - 10;
export const EXPLAINER_FRAMES = OUTRO_AT + OUTRO;

const inOut = Easing.bezier(0.77, 0, 0.175, 1);

export const Explainer: React.FC = () => {
  const frame = useCurrentFrame();
  const { height } = phoneSize(PHONE_W);
  const t = frame / 30;
  const turnY = Math.sin(t * 0.7) * 2 + Math.sin(t * 1.9) * 0.4;
  const turnX = Math.sin(t * 0.55 + 1.2) * 1.3;
  const out = interpolate(frame, [OUTRO_AT, OUTRO_AT + 14], [0, 1], { ...clamp, easing: inOut });
  const phoneIn = interpolate(frame, [0, 18], [0, 1], { ...clamp, easing: ease.out });
  const top = 470;

  return (
    <AbsoluteFill style={{ background: color.linen }}>
      <Backdrop />
      <AbsoluteFill style={{ opacity: 1 - out, transform: `scale(${1 - out * 0.06})` }}>
        <div
          style={{
            position: "absolute",
            left: (W - PHONE_W) / 2,
            top: top + (1 - phoneIn) * 80,
            width: PHONE_W,
            height,
            perspective: 2200,
            opacity: phoneIn,
          }}
        >
          <div
            style={{
              position: "absolute",
              left: 26,
              top: 46,
              width: PHONE_W,
              height: height - 24,
              borderRadius: 90,
              background: "rgba(42, 32, 21, 0.16)",
              filter: "blur(30px)",
              transform: `rotateY(${turnY}deg) rotateX(${turnX}deg)`,
            }}
          />
          <div style={{ position: "absolute", inset: 0, transform: `rotateY(${turnY}deg) rotateX(${turnX}deg)` }}>
            <Phone width={PHONE_W}>
              {SHOTS.map((s, i) => (
                <Sequence key={i} from={STARTS[i]} durationInFrames={len(s)} layout="none">
                  <Fade first={i === 0}>
                    <Clip name={TAKE} from={s.from} playbackRate={s.rate} hide={s.hide} />
                  </Fade>
                </Sequence>
              ))}
            </Phone>
          </div>
        </div>
        {SHOTS.map((s, i) => (
          <Caption key={i} i={i} at={STARTS[i]} end={STARTS[i] + len(s)} frame={frame} />
        ))}
      </AbsoluteFill>
      <Sequence from={OUTRO_AT}>
        <End />
      </Sequence>
      <Grain />
    </AbsoluteFill>
  );
};

const Fade: React.FC<{ first: boolean; children: React.ReactNode }> = ({ first, children }) => {
  const frame = useCurrentFrame();
  const o = first ? 1 : interpolate(frame, [0, XF], [0, 1], clamp);
  return <div style={{ position: "absolute", inset: 0, opacity: o }}>{children}</div>;
};

/** Kicker and title above the phone; the kicker only animates when it changes. */
const Caption: React.FC<{ i: number; at: number; end: number; frame: number }> = ({ i, at, end, frame }) => {
  if (frame < at || frame >= end - XF) return null;
  const shot = SHOTS[i];
  const newKicker = i === 0 || SHOTS[i - 1].kicker !== shot.kicker;
  const inP = interpolate(frame, [at, at + 10], [0, 1], { ...clamp, easing: ease.out });
  const kick = newKicker ? inP : 1;
  return (
    <div style={{ position: "absolute", top: 150, left: 70, right: 70, textAlign: "center", fontFamily: font }}>
      <div style={{ display: "inline-block", fontWeight: 600, fontSize: 30, letterSpacing: 5, textTransform: "uppercase", color: color.nar, opacity: kick }}>
        {shot.kicker}
      </div>
      <div
        style={{
          marginTop: 22,
          fontWeight: 700,
          fontSize: 62,
          lineHeight: 1.1,
          letterSpacing: -1.2,
          color: color.ink,
          opacity: inP,
          transform: `translateY(${(1 - inP) * 18}px)`,
        }}
      >
        {shot.title}
      </div>
    </div>
  );
};

const End: React.FC = () => {
  const frame = useCurrentFrame();
  const enter = interpolate(frame, [4, 22], [0, 1], { ...clamp, easing: ease.out });
  const open = snip(frame, 10);
  const line = interpolate(frame, [22, 36], [0, 1], { ...clamp, easing: ease.out });
  const small = interpolate(frame, [30, 44], [0, 1], { ...clamp, easing: ease.out });
  return (
    <AbsoluteFill style={{ alignItems: "center", opacity: enter, fontFamily: font }}>
      <div style={{ marginTop: 520, translate: `0 ${(1 - enter) * 40}px` }}>
        <Shears width={560} open={open} />
      </div>
      <div style={{ marginTop: 34, fontWeight: 800, fontSize: 124, letterSpacing: -5, color: color.ink, lineHeight: 1 }}>yazılnow</div>
      <div style={{ marginTop: 40, fontWeight: 600, fontSize: 48, color: color.ink, opacity: line }}>Ustanı tap, vaxtını tut</div>
      <div
        style={{
          marginTop: 40,
          display: "flex",
          alignItems: "center",
          gap: 18,
          padding: "20px 40px",
          borderRadius: 28,
          background: color.ink,
          color: "#fff",
          opacity: small,
        }}
      >
        <svg width="40" height="48" viewBox="0 0 384 512" fill="#fff" aria-hidden>
          <path d="M318.7 268.7c-.2-36.7 16.4-64.4 50-84.8-18.8-26.9-47.2-41.7-84.7-44.6-35.5-2.8-74.3 20.7-88.5 20.7-15 0-49.4-19.7-76.4-19.7C63.3 141.2 4 184.8 4 273.5q0 39.3 14.4 81.2c12.8 36.7 59 126.7 107.2 125.2 25.2-.6 43-17.9 75.8-17.9 31.8 0 48.3 17.9 76.4 17.9 48.6-.7 90.4-82.5 102.6-119.3-65.2-30.7-61.7-90-61.7-91.9zm-56.6-164.2c27.3-32.4 24.8-61.9 24-72.5-24.1 1.4-52 16.4-67.9 34.9-17.5 19.8-27.8 44.3-25.6 71.9 26.1 2 49.9-11.4 69.5-34.3z" />
        </svg>
        <div style={{ textAlign: "left", lineHeight: 1.05 }}>
          <div style={{ fontSize: 24, fontWeight: 500 }}>App Store-dan yükləyin</div>
          <div style={{ fontSize: 40, fontWeight: 700 }}>App Store</div>
        </div>
      </div>
      <div style={{ marginTop: 26, fontWeight: 700, fontSize: 36, color: color.nar, opacity: small }}>yazilnow.az</div>
    </AbsoluteFill>
  );
};
