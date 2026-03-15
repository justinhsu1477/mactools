// Übersicht Widget: Sun Rise & Set Animation
// 視覺風格對齊 Figma 原版：圓角方形容器、柔和藍色、扁平白雲、四角星、圓點裝飾
// Place this folder in ~/Library/Application Support/Übersicht/widgets/

export const refreshFrequency = 30000; // refresh every 30s

export const command = `echo "$(date +%H:%M)"`;

export const className = `
  top: 80px;
  right: 40px;
  width: 320px;
  height: auto;
  z-index: 1;
  font-family: -apple-system, BlinkMacSystemFont, 'Helvetica Neue', sans-serif;
  -webkit-font-smoothing: antialiased;

  * {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
  }
`;

// ── Helpers ──

function lerpColor(a, b, t) {
  t = Math.max(0, Math.min(1, t));
  const ah = parseInt(a.replace('#', ''), 16);
  const bh = parseInt(b.replace('#', ''), 16);
  const ar = (ah >> 16) & 0xff, ag = (ah >> 8) & 0xff, ab = ah & 0xff;
  const br = (bh >> 16) & 0xff, bg = (bh >> 8) & 0xff, bb = bh & 0xff;
  const rr = Math.round(ar + (br - ar) * t);
  const rg = Math.round(ag + (bg - ag) * t);
  const rb = Math.round(ab + (bb - ab) * t);
  return `#${((rr << 16) | (rg << 8) | rb).toString(16).padStart(6, '0')}`;
}

function lerp(a, b, t) {
  return a + (b - a) * Math.max(0, Math.min(1, t));
}

// ── Sky colors matching Figma's soft palette ──

function getSkyColors(progress) {
  // Figma 原版的柔和色調
  const phases = [
    { at: 0.00, top: '#0D1B3E', bot: '#1A2755' },   // 深夜
    { at: 0.20, top: '#1A2755', bot: '#2D3A6B' },   // 黎明前
    { at: 0.25, top: '#D4A574', bot: '#E8C9A0' },   // 日出
    { at: 0.30, top: '#8BADD4', bot: '#A8C4E0' },   // 早晨 - Figma 的柔和藍
    { at: 0.40, top: '#88AACA', bot: '#9AB8D8' },   // 上午 - 主色調
    { at: 0.50, top: '#85A8C8', bot: '#98B5D5' },   // 正午
    { at: 0.65, top: '#88AACA', bot: '#9AB8D8' },   // 下午
    { at: 0.75, top: '#C08060', bot: '#D4A080' },   // 日落
    { at: 0.82, top: '#4A3565', bot: '#2D2555' },   // 黃昏
    { at: 0.88, top: '#1A2050', bot: '#15183D' },   // 入夜
    { at: 1.00, top: '#0D1B3E', bot: '#1A2755' },   // 深夜
  ];

  for (let i = 0; i < phases.length - 1; i++) {
    if (progress >= phases[i].at && progress <= phases[i + 1].at) {
      const t = (progress - phases[i].at) / (phases[i + 1].at - phases[i].at);
      return {
        top: lerpColor(phases[i].top, phases[i + 1].top, t),
        bot: lerpColor(phases[i].bot, phases[i + 1].bot, t),
      };
    }
  }
  return { top: phases[0].top, bot: phases[0].bot };
}

// ── Four-pointed Star (Figma 的四角星形狀) ──

const FourPointStar = ({ x, y, size, opacity, delay, color }) => (
  <g style={{ animation: `starTwinkle ${3 + delay}s ease-in-out infinite`, animationDelay: `${delay}s` }}>
    <path
      d={`M${x},${y - size} C${x + size * 0.15},${y - size * 0.15} ${x + size * 0.15},${y - size * 0.15} ${x + size},${y} C${x + size * 0.15},${y + size * 0.15} ${x + size * 0.15},${y + size * 0.15} ${x},${y + size} C${x - size * 0.15},${y + size * 0.15} ${x - size * 0.15},${y + size * 0.15} ${x - size},${y} C${x - size * 0.15},${y - size * 0.15} ${x - size * 0.15},${y - size * 0.15} ${x},${y - size}`}
      fill={color || 'rgba(255,255,255,0.8)'}
      opacity={opacity || 0.8}
    />
  </g>
);

// ── Soft Circle Dot (Figma 的圓點裝飾) ──

const SoftDot = ({ x, y, r, opacity, delay }) => (
  <circle
    cx={x} cy={y} r={r}
    fill="rgba(255,255,255,0.25)"
    opacity={opacity || 0.3}
    style={{ animation: `dotPulse ${4 + delay}s ease-in-out infinite`, animationDelay: `${delay}s` }}
  />
);

// ── Flat Cloud (Figma 的扁平白雲風格) ──

const FlatCloud = ({ x, y, scale, delay }) => (
  <g
    transform={`translate(${x}, ${y}) scale(${scale})`}
    style={{ animation: `cloudDrift ${8 + delay * 2}s ease-in-out infinite`, animationDelay: `${delay}s` }}
  >
    {/* 底部大橢圓 */}
    <ellipse cx="0" cy="8" rx="42" ry="12" fill="rgba(255,255,255,0.92)" />
    {/* 左隆起 */}
    <ellipse cx="-14" cy="0" rx="20" ry="16" fill="rgba(255,255,255,0.95)" />
    {/* 右隆起 */}
    <ellipse cx="12" cy="-2" rx="22" ry="18" fill="rgba(255,255,255,0.93)" />
    {/* 頂部小隆起 */}
    <ellipse cx="0" cy="-6" rx="14" ry="12" fill="rgba(255,255,255,0.96)" />
  </g>
);

// ── Sun (柔和的太陽) ──

const Sun = ({ cx, cy, visible }) => (
  <g opacity={visible ? 1 : 0} style={{ transition: 'opacity 2s ease' }}>
    {/* 外層光暈 */}
    <circle cx={cx} cy={cy} r="28" fill="rgba(255,220,100,0.15)" />
    <circle cx={cx} cy={cy} r="22" fill="rgba(255,220,100,0.25)" />
    {/* 太陽本體 */}
    <circle cx={cx} cy={cy} r="16" fill="#FFD966" />
    <circle cx={cx} cy={cy} r="16" fill="url(#sunGrad)" />
  </g>
);

// ── Moon (柔和的月亮) ──

const MoonSvg = ({ cx, cy, visible }) => (
  <g opacity={visible ? 1 : 0} style={{ transition: 'opacity 2s ease' }}>
    {/* 月光光暈 */}
    <circle cx={cx} cy={cy} r="22" fill="rgba(200,210,255,0.12)" />
    {/* 月亮本體 */}
    <circle cx={cx} cy={cy} r="14" fill="#E8E8D8" />
    {/* 月亮陰影 (讓它看起來像彎月) */}
    <circle cx={cx + 5} cy={cy - 3} r="10" fill="rgba(180,180,160,0.15)" />
  </g>
);

// ── Main Render ──

export const render = ({ output }) => {
  const now = new Date();
  const preciseHour = now.getHours() + now.getMinutes() / 60;
  const progress = preciseHour / 24;
  const isDay = progress > 0.25 && progress < 0.75;
  const showStars = progress <= 0.25 || progress >= 0.78;
  const showSun = progress > 0.22 && progress < 0.8;
  const showMoon = progress <= 0.24 || progress >= 0.76;

  const skyColors = getSkyColors(progress);

  // 太陽軌道 (拋物線)
  const sunAngle = ((progress - 0.25) / 0.5) * Math.PI;
  const sunX = 160 + Math.cos(Math.PI - sunAngle) * 120;
  const sunY = 200 - Math.sin(sunAngle) * 170;

  // 月亮軌道
  const moonProgress = progress < 0.5 ? progress + 0.5 : progress - 0.5;
  const moonAngle = ((moonProgress - 0.25) / 0.5) * Math.PI;
  const moonX = 160 + Math.cos(Math.PI - moonAngle) * 100;
  const moonY = 200 - Math.sin(moonAngle) * 140;

  const timeStr = now.toLocaleTimeString('zh-TW', { hour: '2-digit', minute: '2-digit', hour12: false });
  const dateStr = now.toLocaleDateString('zh-TW', { month: 'long', day: 'numeric', weekday: 'short' });

  let periodLabel;
  if (progress < 0.22) periodLabel = '深夜';
  else if (progress < 0.3) periodLabel = '日出';
  else if (progress < 0.5) periodLabel = '上午';
  else if (progress < 0.55) periodLabel = '正午';
  else if (progress < 0.72) periodLabel = '下午';
  else if (progress < 0.84) periodLabel = '日落';
  else periodLabel = '夜晚';

  // 雲的透明度 (夜晚減淡)
  const cloudOpacity = isDay ? 0.95 : 0.3;

  return (
    <div style={{
      width: 320,
      borderRadius: 50,
      overflow: 'hidden',
      boxShadow: '0 6px 24px rgba(0,0,0,0.2)',
    }}>
      {/* 天空動畫區 - 對齊 Figma 的圓角方形風格 */}
      <svg
        width="320" height="280"
        viewBox="0 0 320 280"
        style={{ display: 'block' }}
      >
        <defs>
          {/* 天空漸層 */}
          <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={skyColors.top} />
            <stop offset="100%" stopColor={skyColors.bot} />
          </linearGradient>
          {/* 太陽漸層 */}
          <radialGradient id="sunGrad" cx="40%" cy="40%">
            <stop offset="0%" stopColor="#FFF5CC" />
            <stop offset="50%" stopColor="#FFD966" />
            <stop offset="100%" stopColor="#F0C040" />
          </radialGradient>
          {/* 日出/日落光暈 */}
          <radialGradient id="horizonGlow" cx="50%" cy="100%">
            <stop offset="0%" stopColor="rgba(255,180,80,0.4)" />
            <stop offset="100%" stopColor="rgba(255,180,80,0)" />
          </radialGradient>
        </defs>

        {/* 動畫 keyframes */}
        <style>{`
          @keyframes starTwinkle {
            0%, 100% { opacity: 1; }
            50% { opacity: 0.15; }
          }
          @keyframes dotPulse {
            0%, 100% { opacity: 0.3; }
            50% { opacity: 0.12; }
          }
          @keyframes cloudDrift {
            0%, 100% { transform: translate(0px, 0px); }
            50% { transform: translate(20px, 0px); }
          }
        `}</style>

        {/* 天空背景 */}
        <rect x="0" y="0" width="320" height="280" fill="url(#skyGrad)" rx="0" />

        {/* 日出/日落時的地平線光暈 */}
        {(progress > 0.2 && progress < 0.32 || progress > 0.7 && progress < 0.85) && (
          <ellipse cx="160" cy="260" rx="140" ry="60"
            fill={progress < 0.5 ? 'rgba(255,200,100,0.25)' : 'rgba(255,120,60,0.25)'}
          />
        )}

        {/* 星星 - 四角星形 (Figma 風格) */}
        <g opacity={showStars ? 1 : 0} style={{ transition: 'opacity 2s ease' }}>
          <FourPointStar x={40} y={35} size={8} opacity={0.7} delay={0} />
          <FourPointStar x={280} y={28} size={10} opacity={0.8} delay={0.5} />
          <FourPointStar x={190} y={50} size={6} opacity={0.5} delay={1.2} />
          <FourPointStar x={100} y={70} size={7} opacity={0.6} delay={0.8} />
          <FourPointStar x={250} y={90} size={9} opacity={0.7} delay={1.5} />
          <FourPointStar x={55} y={120} size={5} opacity={0.4} delay={2.0} />
          <FourPointStar x={300} y={140} size={6} opacity={0.5} delay={0.3} />
          <FourPointStar x={140} y={30} size={7} opacity={0.6} delay={1.8} />

          {/* 大四角星 (像 Figma 右上角的裝飾) */}
          <FourPointStar x={275} y={45} size={14} opacity={0.6} delay={0.5} color="rgba(180,200,230,0.5)" />
          <FourPointStar x={60} y={85} size={12} opacity={0.5} delay={1.0} color="rgba(180,200,230,0.4)" />
        </g>

        {/* 圓點裝飾 (Figma 的淡色圓點) */}
        <g opacity={showStars ? 0.8 : (isDay ? 0.2 : 0)}>
          <SoftDot x={70} y={45} r={4} opacity={0.3} delay={0} />
          <SoftDot x={200} y={65} r={3} opacity={0.25} delay={1} />
          <SoftDot x={130} y={100} r={3.5} opacity={0.2} delay={2} />
          <SoftDot x={260} y={120} r={3} opacity={0.25} delay={0.5} />
          <SoftDot x={45} y={150} r={4} opacity={0.3} delay={1.5} />
          <SoftDot x={290} y={80} r={2.5} opacity={0.2} delay={0.8} />
          <SoftDot x={160} y={140} r={3} opacity={0.2} delay={1.2} />
        </g>

        {/* 太陽 */}
        <Sun cx={sunX} cy={sunY} visible={showSun} />

        {/* 月亮 */}
        <MoonSvg cx={moonX} cy={moonY} visible={showMoon} />

        {/* 雲 (Figma 的扁平白雲風格) */}
        <g opacity={cloudOpacity} style={{ transition: 'opacity 2s ease' }}>
          {/* 大雲 - 左下 */}
          <FlatCloud x={90} y={170} scale={1.2} delay={0} />
          {/* 小雲 - 右上 */}
          <FlatCloud x={250} y={80} scale={0.65} delay={2} />
          {/* 中雲 - 左上 */}
          <FlatCloud x={50} y={100} scale={0.5} delay={4} />
        </g>

      </svg>

      {/* 底部資訊列 */}
      <div style={{
        padding: '12px 18px',
        background: isDay
          ? 'rgba(255,255,255,0.3)'
          : 'rgba(15,20,45,0.6)',
        backdropFilter: 'blur(10px)',
        WebkitBackdropFilter: 'blur(10px)',
        color: isDay ? '#334' : '#dde',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
      }}>
        <div>
          <div style={{ fontSize: 22, fontWeight: 700, letterSpacing: 1 }}>{timeStr}</div>
          <div style={{ fontSize: 11, opacity: 0.65, marginTop: 2 }}>{dateStr}</div>
        </div>
        <div style={{
          background: isDay ? 'rgba(0,0,0,0.06)' : 'rgba(255,255,255,0.1)',
          padding: '5px 12px',
          borderRadius: 12,
          fontSize: 12,
          fontWeight: 600,
        }}>
          {periodLabel}
        </div>
      </div>
    </div>
  );
};
