import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';
import { BADGE_COLORS, MARK, WEB_BADGE, shortListing, type BadgeTarget, type BadgeTheme } from './badge';

/**
 * PNG copies of the badge, drawn at build time with the site's own font
 * (Plus Jakarta Sans, from assets/fonts, under the SIL Open Font License).
 *   - web badge PNGs, for site builders that only take an uploaded picture
 *   - a square post (1080 x 1080) and a story (1080 x 1920) for each place
 */

let fontCache: Promise<{ name: string; data: Buffer; weight: 500 | 700 | 800; style: 'normal' }[]> | undefined;

function fonts() {
  fontCache ??= Promise.all(
    ([500, 700, 800] as const).map(async (weight) => ({
      name: 'Jakarta',
      data: await readFile(join(process.cwd(), 'assets', 'fonts', `PlusJakartaSans-${weight}.ttf`)),
      weight,
      style: 'normal' as const,
    })),
  );
  return fontCache;
}

const CACHE = { 'Cache-Control': 'public, max-age=86400, s-maxage=604800' };

function Mark({ size }: { size: number }) {
  return (
    <div style={{ display: 'flex', width: size, height: size, borderRadius: size * 0.22, overflow: 'hidden' }}>
      <svg width={size} height={size} viewBox="0 0 64 64">
        <rect width="64" height="64" fill={MARK.sky} />
        <path d={MARK.backRidgePath} fill={MARK.backRidge} />
        <path d={MARK.ridgePath} fill={MARK.ridge} />
        <path d={MARK.starPath} fill={MARK.star} />
      </svg>
    </div>
  );
}

/** The Franklins along the bottom of a post, the same ridge as the site's page headers. */
function Ridge({ width, height }: { width: number; height: number }) {
  return (
    <svg width={width} height={height} viewBox="0 0 1440 220" preserveAspectRatio="none" style={{ position: 'absolute', left: 0, bottom: 0 }}>
      <path
        d="M0 220 L0 168 L150 120 L280 158 L430 66 L560 140 L700 96 L860 152 L1000 104 L1150 158 L1290 122 L1440 164 L1440 220 Z"
        fill="#0B6B6A"
        opacity="0.55"
      />
      <path
        d="M0 220 L0 196 L170 164 L330 198 L500 146 L660 192 L820 158 L980 200 L1140 168 L1300 202 L1440 180 L1440 220 Z"
        fill="#B5462A"
        opacity="0.8"
      />
    </svg>
  );
}

export async function webBadgePng(theme: BadgeTheme) {
  const c = BADGE_COLORS[theme];
  const s = 2;
  return new ImageResponse(
    (
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          width: '100%',
          height: '100%',
          background: c.bg,
          border: `${s}px solid ${c.border}`,
          borderRadius: 14 * s,
          padding: `0 ${8 * s}px`,
          fontFamily: 'Jakarta',
        }}
      >
        <Mark size={48 * s} />
        <div style={{ display: 'flex', flexDirection: 'column', marginLeft: 12 * s }}>
          <div style={{ fontSize: 10.5 * s, fontWeight: 700, letterSpacing: 1.6 * s, color: c.eyebrow }}>FEATURED ON</div>
          <div style={{ fontSize: 22 * s, fontWeight: 800, color: c.word, marginTop: 1 * s, lineHeight: 1.1 }}>elpaso.fyi</div>
        </div>
      </div>
    ),
    { width: WEB_BADGE.width * s, height: WEB_BADGE.height * s, fonts: await fonts(), headers: CACHE },
  );
}

/** Smaller type for longer names, so every name fits on two lines or fewer. */
function nameSize(name: string, base: number) {
  if (name.length > 34) return Math.round(base * 0.62);
  if (name.length > 22) return Math.round(base * 0.78);
  return base;
}

/** The printed link stays on one line: about 0.56em a character at this weight, 900px wide. */
function urlSize(text: string, base: number) {
  return Math.min(base, Math.floor(900 / (text.length * 0.56)));
}

export async function socialPng(target: BadgeTarget, shape: 'square' | 'story') {
  const story = shape === 'story';
  const width = 1080;
  const height = story ? 1920 : 1080;
  const ridgeH = story ? 420 : 260;
  const name = target.name;
  const link = shortListing(target);

  return new ImageResponse(
    (
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          position: 'relative',
          width: '100%',
          height: '100%',
          background: '#17201F',
          color: '#FFFFFF',
          fontFamily: 'Jakarta',
          padding: story ? '180px 90px 0' : '90px 90px 0',
        }}
      >
        <Ridge width={width} height={ridgeH} />

        <div style={{ display: 'flex', alignItems: 'center' }}>
          <Mark size={story ? 150 : 120} />
          <div style={{ display: 'flex', flexDirection: 'column', marginLeft: 36 }}>
            <div style={{ fontSize: story ? 38 : 32, fontWeight: 700, letterSpacing: 7, color: '#E0A43B' }}>FEATURED ON</div>
            <div style={{ fontSize: story ? 104 : 88, fontWeight: 800, lineHeight: 1.05 }}>elpaso.fyi</div>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', flexGrow: 1, justifyContent: 'center', paddingBottom: story ? 40 : 0 }}>
          <div style={{ display: 'flex', width: 140, height: 8, background: '#E0A43B', borderRadius: 4 }} />
          <div
            style={{
              display: 'flex',
              fontSize: nameSize(name, story ? 112 : 96),
              fontWeight: 800,
              lineHeight: 1.08,
              marginTop: story ? 56 : 40,
              maxWidth: 900,
            }}
          >
            {name}
          </div>
          <div style={{ display: 'flex', fontSize: story ? 44 : 38, fontWeight: 500, color: '#E4E0D8', marginTop: 24, maxWidth: 900 }}>
            {`${target.kind} · ${target.area}`}
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', marginBottom: ridgeH + (story ? 70 : 24) }}>
          <div style={{ display: 'flex', fontSize: story ? 36 : 30, fontWeight: 500, color: '#E4E0D8' }}>
            The independent guide to El Paso, Texas
          </div>
          <div style={{ display: 'flex', fontSize: urlSize(link, story ? 44 : 36), fontWeight: 700, color: '#FFFFFF', marginTop: 10 }}>
            {link}
          </div>
        </div>
      </div>
    ),
    { width, height, fonts: await fonts(), headers: CACHE },
  );
}
