import React from 'react';
import { ActorSpec } from './art/Person';
import { Actor } from './art/Actor';
import { PAL } from './art/palette';
import {
  WorkshopEnv,
  WorkshopWorktable,
  BazaarLaneEnv,
  BookshopInteriorEnv,
  NightCourtyardEnv,
} from './art/Envs';
import { FPS, HEIGHT, WIDTH, SCENE_COUNT, sceneDur, sceneEnd, sceneStart, activeSubtitle } from './lib/story';
import { clamp, rng, V2 } from './lib/anim';
import { SceneOut, makeCtx, headroom, clampCam, sideroom, WORKTABLE_Y } from './scenes/kit';
import { SCENES } from './scenes';
import { smoothEmotion } from './lib/emotion';
import { LightLayer, RimDefs, ShadeLayer, Texture, TextureDefs, WorldLight, rigFor } from './art/Lighting';

export { Texture, TextureDefs };
export const PRE_DISSOLVE_FRAMES = 10;

const AtmosphereMotes: React.FC<{ t: number; warm: boolean; id: number }> = ({ t, warm, id }) => {
  const r = rng(300 + id);
  const motes = Array.from({ length: 18 }).map(() => ({
    x: r() * WIDTH,
    y: r() * HEIGHT,
    s: 1 + r() * 2.4,
    sp: 3.5 + r() * 7,
    ph: r() * 10,
  }));
  return (
    <g pointerEvents="none">
      <defs>
        <radialGradient id={`bloom${id}`} cx="22%" cy="14%" r="70%">
          <stop offset="0" stopColor={warm ? '#ffd9a0' : '#e6f2ff'} stopOpacity={0.11} />
          <stop offset="1" stopColor="#fff" stopOpacity={0} />
        </radialGradient>
        <linearGradient id={`fall${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0.7" stopColor="#000" stopOpacity={0} />
          <stop offset="1" stopColor="#000" stopOpacity={0.26} />
        </linearGradient>
      </defs>
      <rect width={WIDTH} height={HEIGHT} fill={`url(#fall${id})`} />
      {motes.map((m, i) => (
        <circle
          key={i}
          cx={(((m.x + t * m.sp * 3 + Math.sin(t * 0.4 + m.ph) * 22) % WIDTH) + WIDTH) % WIDTH}
          cy={(((m.y - t * m.sp) % HEIGHT) + HEIGHT) % HEIGHT}
          r={m.s}
          fill="#fff6dc"
          opacity={0.045 + 0.045 * Math.sin(t * 0.8 + m.ph)}
        />
      ))}
    </g>
  );
};

export const SingleScenePass: React.FC<{
  sceneIdx: number;
  gFrame: number;
  opacity?: number;
}> = ({ sceneIdx, gFrame, opacity = 1 }) => {
  const i = clamp(sceneIdx, 0, SCENE_COUNT - 1);
  const g = gFrame / FPS;
  const s0 = sceneStart(i);
  const sid = `s${i}`;
  const c = makeCtx(i, sceneDur(i), g);
  const out: SceneOut = SCENES[i](c);

  const actors: ActorSpec[] = out.actors.map((a) => {
    const base = a.expr ?? 'neutral';
    const sm = smoothEmotion(a.id, g, base);
    // no dialogue-hit active → keep the scene's own (possibly blended) expression
    if (sm.exprK === 0 && sm.expr === base) return a;
    return { ...a, expr: sm.expr, expr2: sm.expr2, exprK: sm.exprK };
  });

  const prog = clamp((g - s0) / Math.max(0.1, sceneDur(i)));
  const zMul = 1 + 0.025 * prog * prog * (3 - 2 * prog);
  const [cx0, cy0, z0] = sideroom(out.cam, actors, zMul);
  const zp = z0 * zMul;
  const [cxg, cyg, z] = clampCam(headroom([cx0, cy0, zp], actors));
  const pal = out.pal ?? PAL.morning;
  const tg = g;
  const cx = cxg + Math.sin(tg * 0.85 + i) * 1.4;
  const cy = cyg + Math.sin(tg * 0.65 + 2 + i) * 1.2;
  const roll = Math.sin(tg * 0.45 + i) * 0.1;

  const bgProps = out.bgProps ?? {};
  const { dusk, ...envProps } = bgProps as { dusk?: boolean } & Record<string, unknown>;
  const rig = rigFor(out.bg, pal, dusk);

  const behindWorktable = out.bg === 'workshop' && out.worktable !== false;
  const clipY = WORKTABLE_Y + 24;
  const onSurface = (pt: V2 | null | undefined) => !!pt && pt[1] >= 510 && pt[1] <= clipY;
  const eligible = (a: ActorSpec) =>
    a.z !== 'front' && a.walk == null && behindWorktable && a.x > 960;
  const maskOf = (a: ActorSpec) => ({ front: onSurface(a.hf), rear: onSurface(a.hr) });
  const armsOver = (a: ActorSpec) => {
    if (!eligible(a)) return false;
    const m = maskOf(a);
    return m.front || m.rear;
  };
  const midY = out.midY ?? 690;
  const back = actors.filter((a) => a.z !== 'front');
  const backFar = out.mid ? back.filter((a) => (a.y ?? 930) < midY) : [];
  const backNear = out.mid ? back.filter((a) => (a.y ?? 930) >= midY) : back;
  const front = actors.filter((a) => a.z === 'front');
  const over = back.filter(armsOver);
  const warm = parseInt(pal.tint.slice(1, 3), 16) >= parseInt(pal.tint.slice(5, 7), 16);

  return (
    <g opacity={opacity}>
      <RimDefs id={String(i)} rig={rig} />
      <defs>
        <filter id={`dof${i}`} x="-5%" y="-5%" width="110%" height="110%">
          <feGaussianBlur stdDeviation="0.8" />
        </filter>
        <filter id={`grade${i}`} x="-2%" y="-2%" width="104%" height="104%" colorInterpolationFilters="sRGB">
          <feColorMatrix type="saturate" values="1.1" />
          <feComponentTransfer>
            <feFuncR type="linear" slope="1.06" intercept="-0.03" />
            <feFuncG type="linear" slope="1.06" intercept="-0.03" />
            <feFuncB type="linear" slope="1.06" intercept="-0.03" />
          </feComponentTransfer>
        </filter>
        <clipPath id={`armclip${i}`}>
          <rect x={-600} y={-600} width={3400} height={clipY + 600} />
        </clipPath>
        <radialGradient id={`vg${i}`} cx="50%" cy="48%" r="75%">
          <stop offset="0.55" stopColor="#000" stopOpacity={0} />
          <stop offset="1" stopColor="#000" stopOpacity={pal.vig} />
        </radialGradient>
      </defs>

      <g
        transform={`translate(960 540) rotate(${roll}) scale(${z}) translate(${-cx} ${-cy})`}
        filter={`url(#grade${i})`}
      >
        <g filter={`url(#dof${i})`}>
          {out.bg === 'workshop' && <WorkshopEnv pal={pal} t={tg} sid={sid} {...envProps} />}
          {out.bg === 'bazaar' && <BazaarLaneEnv pal={pal} t={tg} sid={sid} {...envProps} shopDX={out.shopDX ?? 0} />}
          {out.bg === 'bookshop' && <BookshopInteriorEnv pal={pal} t={tg} sid={sid} />}
          {out.bg === 'courtyard' && <NightCourtyardEnv pal={pal} t={tg} sid={sid} />}
        </g>
        {out.bgFront}
        {backFar.map((a, k) => (
          <g key={`bf${k}${a.id}`} filter={`url(#rim${i})`}>
            <Actor a={a} t={tg} g={g} instanceId={`${sid}-${a.id}-all`} light={rig.dir} />
          </g>
        ))}
        {out.mid}
        {backNear.map((a, k) => (
          <g key={`b${k}${a.id}`} filter={`url(#rim${i})`}>
            <Actor
              a={armsOver(a) ? { ...a, armsMask: maskOf(a) } : a}
              t={tg}
              g={g}
              instanceId={`${sid}-${a.id}-${armsOver(a) ? 'body' : 'all'}`}
              part={armsOver(a) ? 'body' : 'all'}
              light={rig.dir}
            />
          </g>
        ))}
        {behindWorktable && <WorkshopWorktable pal={pal} sid={sid} />}
        {out.props}
        {over.length > 0 && (
          <g clipPath={`url(#armclip${i})`}>
            {over.map((a, k) => (
              <g key={`o${k}${a.id}`} filter={`url(#rim${i})`}>
                <Actor
                  a={{ ...a, armsMask: maskOf(a) }}
                  t={tg}
                  g={g}
                  instanceId={`${sid}-${a.id}-arms`}
                  part="arms"
                  light={rig.dir}
                />
              </g>
            ))}
          </g>
        )}
        {front.map((a, k) => (
          <g key={`f${k}${a.id}`} filter={`url(#rim${i})`}>
            <Actor a={a} t={tg} g={g} instanceId={`${sid}-${a.id}-all`} light={rig.dir} />
          </g>
        ))}
        {out.front}
        <WorldLight id={i} t={tg} rig={rig} />
      </g>

      <ShadeLayer id={i} rig={rig} t={tg} />
      <LightLayer id={i} t={tg} rig={rig} hazeOp={pal.hazeOp} />
      <rect width={WIDTH} height={HEIGHT} fill={pal.tint} opacity={pal.tintOp} pointerEvents="none" />
      <AtmosphereMotes t={tg} warm={warm} id={i} />
      <rect width={WIDTH} height={HEIGHT} fill={`url(#vg${i})`} pointerEvents="none" />
    </g>
  );
};

/** Pure SVG frame renderer usable inside both Remotion and standard React/Vite players */
export const FilmFrameSVG: React.FC<{
  frame: number;
  showSubtitles?: boolean;
  showHud?: boolean;
  className?: string;
}> = ({ frame, showSubtitles = false, showHud = false, className }) => {
  const g = frame / FPS;
  // Determine active shot index i
  let activeIdx = 0;
  for (let i = 0; i < SCENE_COUNT; i++) {
    if (g >= sceneStart(i) && g < sceneEnd(i) + 0.01) {
      activeIdx = i;
      break;
    }
  }

  // Check if next shot is in its PRE_DISSOLVE_FRAMES pre-roll window
  const nextIdx = activeIdx + 1;
  const nextStartFrame = nextIdx < SCENE_COUNT ? Math.round(sceneStart(nextIdx) * FPS) : Infinity;
  const preStartFrame = nextStartFrame - PRE_DISSOLVE_FRAMES;
  const inDissolve = nextIdx < SCENE_COUNT && frame >= preStartFrame && frame < nextStartFrame;
  const nextOpacity = inDissolve ? clamp((frame - preStartFrame) / PRE_DISSOLVE_FRAMES, 0, 1) : 0;

  const sub = showSubtitles ? activeSubtitle(g) : null;

  return (
    <svg
      width="100%"
      height="100%"
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      className={className}
      style={{ display: 'block', background: '#0e1014' }}
    >
      <TextureDefs />
      <SingleScenePass sceneIdx={activeIdx} gFrame={frame} opacity={1} />
      {inDissolve && <SingleScenePass sceneIdx={nextIdx} gFrame={frame} opacity={nextOpacity} />}
      <Texture />

      {showSubtitles && sub && (
        <g transform="translate(960 1005)" pointerEvents="none">
          <rect
            x={-Math.min(760, Math.max(260, sub.text.length * 14))}
            y={-42}
            width={Math.min(1520, Math.max(520, sub.text.length * 28))}
            height={62}
            rx={12}
            fill="#0d1117"
            fillOpacity={0.78}
            stroke="#ffffff"
            strokeOpacity={0.15}
            strokeWidth={1.5}
          />
          <text
            x={0}
            y={-2}
            textAnchor="middle"
            fontFamily="'Noto Sans Bengali', 'Hind Siliguri', sans-serif"
            fontSize={30}
            fontWeight={700}
            fill={sub.sp === '-' ? '#f5efe2' : '#ffe066'}
          >
            {sub.sp !== '-' ? `“${sub.text}”` : sub.text}
          </text>
        </g>
      )}

      {showHud && (
        <g transform="translate(36 48)" pointerEvents="none">
          <rect x={0} y={-32} width={310} height={46} rx={8} fill="#0b0f17" fillOpacity={0.72} />
          <text
            x={16}
            y={-3}
            fontFamily="monospace"
            fontSize={20}
            fontWeight={700}
            fill="#fbbf24"
          >
            {`SH${String(activeIdx + 1).padStart(2, '0')} | F:${String(frame).padStart(5, '0')} | ${Math.floor(g / 60)}:${(g % 60).toFixed(1).padStart(4, '0')}`}
          </text>
        </g>
      )}
    </svg>
  );
};
