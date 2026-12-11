import { ImageResponse } from 'next/og';

import { chakraFlowerSvg } from '@/components/brand/chakra-geometry';
import { SITE_NAME, SITE_TAGLINE } from '@/lib/seo';

export const alt = `${SITE_NAME} — ${SITE_TAGLINE}`;
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

/** Share image. Uses the renderer's built-in font: ours are WOFF2, which it cannot read. */
export default function OpengraphImage() {
  const flower = `data:image/svg+xml;base64,${Buffer.from(chakraFlowerSvg(420)).toString('base64')}`;
  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        background: '#070B1F',
        color: '#FAF7F0',
      }}
    >
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', padding: '0 90px', gap: 70 }}>
        {/* eslint-disable-next-line @next/next/no-img-element -- next/image does not exist here */}
        <img src={flower} width={380} height={380} alt="" />
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ fontSize: 30, letterSpacing: 8, color: '#FF9933' }}>
            {SITE_NAME.toUpperCase()}
          </div>
          <div style={{ fontSize: 92, lineHeight: 1.05, marginTop: 24 }}>Every Hand</div>
          <div style={{ fontSize: 92, lineHeight: 1.05, display: 'flex', gap: 24 }}>
            <span style={{ color: '#FF9933' }}>Lifts</span>
            <span>a Life</span>
          </div>
        </div>
      </div>
      <div
        style={{
          height: 14,
          background: 'linear-gradient(90deg, #FF9933, #FAF7F0 50%, #138808)',
        }}
      />
    </div>,
    size,
  );
}
