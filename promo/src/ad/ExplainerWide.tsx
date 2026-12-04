import React from "react";
import { AbsoluteFill, Easing, interpolate, Sequence, useCurrentFrame } from "remotion";

import { Clip, type Hide, type TakeName } from "../Clip";
import { Phone, phoneSize } from "../Phone";
import { Backdrop, Grain } from "../Promo";
import { Shears, snip } from "../Shears";
import { clamp, color, ease, font } from "../theme";

/*
 * iOS explainer, 16:9 and under 30 s: the same take as Explainer, tighter (no search and
 * map shots, faster cuts). Phone on the right, the step and caption on the left. No sound.
 */
const H = 1080;
const PHONE_W = 446; // ~920 px tall
const XF = 6;
const BG = "rgb(243, 238, 232)";

const DEMO_NOTE: Hide = { from: 120, to: 262, x: 10, y: 534, w: 370, h: 34, color: BG };
const DEMO_CODE: Hide = { from: 500, to: 610, x: 14, y: 226, w: 362, h: 130, color: BG };

type Shot = { from: number; to: number; rate: number; step: string; title: string; sub: string; hide?: Hide[] };
const TAKE: TakeName = "client";
export const WIDE_SHOTS: Shot[] = [
  { from: 0, to: 183, rate: 2, step: "İndi App Store-da", title: "yazılnow iPhone-da", sub: "Bakının salonları və bərbərxanaları bir tətbiqdə" },
  { from: 183, to: 505, rate: 3.5, step: "1 · Hesab", title: "Bir dəqiqəyə hesab", sub: "Ad, nömrə, e-poçt və gələn kod", hide: [DEMO_NOTE] },
  { from: 505, to: 548, rate: 1.3, step: "1 · Hesab", title: "Bir dəqiqəyə hesab", sub: "Ad, nömrə, e-poçt və gələn kod", hide: [DEMO_CODE] },
  { from: 548, to: 765, rate: 2.1, step: "2 · Kəşf edin", title: "Salonları kəşf edin", sub: "Bu gün boş vaxtlar, yaxınlıqdakılar, reytinq" },
  { from: 894, to: 1068, rate: 1.8, step: "2 · Kəşf edin", title: "Boş vaxtı tapın", sub: "Xidmət, gün və saat: bütün şəhər üzrə" },
  { from: 1167, to: 1371, rate: 2, step: "3 · Seçin", title: "Salonu seçin", sub: "Qiymətlər, ustalar və real rəylər" },
  { from: 1371, to: 1665, rate: 2, step: "4 · Yazılın", title: "Dörd toxunuşla növbə", sub: "Xidmət → usta → vaxt → təsdiq" },
  { from: 1665, to: 1821, rate: 1.6, step: "4 · Yazılın", title: "Növbəniz hazırdır", sub: "Hamısı “Növbələr” bölməsində" },
];
const len = (s: Shot) => Math.ceil((s.to - s.from) / s.rate);
const STARTS = WIDE_SHOTS.reduce<number[]>((acc, s, i) => [...acc, i === 0 ? 0 : acc[i - 1] + len(WIDE_SHOTS[i - 1]) - XF], []);
const PHONE_END = STARTS[STARTS.length - 1] + len(WIDE_SHOTS[WIDE_SHOTS.length - 1]);
const OUTRO = 105;
export const WIDE_OUTRO_AT = PHONE_END - 10;
export const EXPLAINER_WIDE_FRAMES = WIDE_OUTRO_AT + OUTRO;

const inOut = Easing.bezier(0.77, 0, 0.175, 1);

export const ExplainerWide: React.FC = () => {
  const frame = useCurrentFrame();
  const { height } = phoneSize(PHONE_W);
  const t = frame / 30;
  const turnY = -4 + Math.sin(t * 0.7) * 1.6;
  const turnX = Math.sin(t * 0.55 + 1.2) * 1;
  const out = interpolate(frame, [WIDE_OUTRO_AT, WIDE_OUTRO_AT + 14], [0, 1], { ...clamp, easing: inOut });
  const phoneIn = interpolate(frame, [0, 18], [0, 1], { ...clamp, easing: ease.out });
  const left = 1180;
  const top = (H - height) / 2;

  return (
    <AbsoluteFill style={{ background: color.linen }}>
      <Backdrop />
      <AbsoluteFill style={{ opacity: 1 - out, transform: `scale(${1 - out * 0.05})` }}>
        <div style={{ position: "absolute", left, top: top + (1 - phoneIn) * 60, width: PHONE_W, height, perspective: 2000, opacity: phoneIn }}>
          <div
            style={{
              position: "absolute",
              left: 18,
              top: 32,
              width: PHONE_W,
              height: height - 18,
              borderRadius: 64,
              background: "rgba(42, 32, 21, 0.16)",
              filter: "blur(24px)",
              transform: `rotateY(${turnY}deg) rotateX(${turnX}deg)`,
            }}
          />
          <div style={{ position: "absolute", inset: 0, transform: `rotateY(${turnY}deg) rotateX(${turnX}deg)` }}>
            <Phone width={PHONE_W}>
              {WIDE_SHOTS.map((s, i) => (
                <Sequence key={i} from={STARTS[i]} durationInFrames={len(s)} layout="none">
                  <Fade first={i === 0}>
                    <Clip name={TAKE} from={s.from} playbackRate={s.rate} hide={s.hide} />
                  </Fade>
                </Sequence>
              ))}
            </Phone>
          </div>
        </div>
        {WIDE_SHOTS.map((s, i) => (
          <Caption key={i} i={i} at={STARTS[i]} end={STARTS[i] + len(s)} frame={frame} />
        ))}
      </AbsoluteFill>
      <Sequence from={WIDE_OUTRO_AT}>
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

/** Step, title and a short line on the left; text only animates when it changes. */
const Caption: React.FC<{ i: number; at: number; end: number; frame: number }> = ({ i, at, end, frame }) => {
  const shot = WIDE_SHOTS[i];
  const prev = WIDE_SHOTS[i - 1];
  const next = WIDE_SHOTS[i + 1];
  const sameNext = next && next.title === shot.title;
  if (frame < at || frame >= end - (sameNext ? 0 : XF)) return null;
  const changed = !prev || prev.title !== shot.title;
  const inP = changed ? interpolate(frame, [at, at + 12], [0, 1], { ...clamp, easing: ease.out }) : 1;
  const newStep = !prev || prev.step !== shot.step;
  const stepP = newStep ? inP : 1;
  return (
    <div style={{ position: "absolute", left: 170, top: 330, width: 860, fontFamily: font }}>
      <div style={{ fontWeight: 600, fontSize: 30, letterSpacing: 5, textTransform: "uppercase", color: color.nar, opacity: stepP }}>{shot.step}</div>
      <div
        style={{
          marginTop: 26,
          fontWeight: 700,
          fontSize: 92,
          lineHeight: 1.02,
          letterSpacing: -2.4,
          color: color.ink,
          opacity: inP,
          transform: `translateY(${(1 - inP) * 22}px)`,
        }}
      >
        {shot.title}
      </div>
      <div style={{ marginTop: 28, fontWeight: 500, fontSize: 38, lineHeight: 1.3, color: color.inkMuted, opacity: inP }}>{shot.sub}</div>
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
    <AbsoluteFill style={{ flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 90, opacity: enter, fontFamily: font }}>
      <div style={{ translate: `0 ${(1 - enter) * 30}px` }}>
        <Shears width={440} open={open} />
      </div>
      <div>
        <div style={{ fontWeight: 800, fontSize: 132, letterSpacing: -5, color: color.ink, lineHeight: 1 }}>yazılnow</div>
        <div style={{ marginTop: 26, fontWeight: 600, fontSize: 48, color: color.ink, opacity: line }}>Ustanı tap, vaxtını tut</div>
        <div style={{ marginTop: 36, display: "flex", alignItems: "center", gap: 36, opacity: small }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16, padding: "18px 34px", borderRadius: 24, background: color.ink, color: "#fff" }}>
            <svg width="36" height="44" viewBox="0 0 384 512" fill="#fff" aria-hidden>
              <path d="M318.7 268.7c-.2-36.7 16.4-64.4 50-84.8-18.8-26.9-47.2-41.7-84.7-44.6-35.5-2.8-74.3 20.7-88.5 20.7-15 0-49.4-19.7-76.4-19.7C63.3 141.2 4 184.8 4 273.5q0 39.3 14.4 81.2c12.8 36.7 59 126.7 107.2 125.2 25.2-.6 43-17.9 75.8-17.9 31.8 0 48.3 17.9 76.4 17.9 48.6-.7 90.4-82.5 102.6-119.3-65.2-30.7-61.7-90-61.7-91.9zm-56.6-164.2c27.3-32.4 24.8-61.9 24-72.5-24.1 1.4-52 16.4-67.9 34.9-17.5 19.8-27.8 44.3-25.6 71.9 26.1 2 49.9-11.4 69.5-34.3z" />
            </svg>
            <div style={{ lineHeight: 1.05 }}>
              <div style={{ fontSize: 22, fontWeight: 500 }}>App Store-dan yükləyin</div>
              <div style={{ fontSize: 36, fontWeight: 700 }}>App Store</div>
            </div>
          </div>
          <div style={{ fontWeight: 700, fontSize: 38, color: color.nar }}>yazilnow.az</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
