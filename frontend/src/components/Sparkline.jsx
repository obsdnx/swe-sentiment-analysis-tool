import React, { useId } from 'react';

export default function Sparkline({ data = [], positive = true, width = 120, height = 40 }) {
  const gradId = useId();

  if (!data || data.length < 2) return <svg width={width} height={height} />;

  const min   = Math.min(...data);
  const max   = Math.max(...data);
  const range = max - min || 1;
  const pad   = 3;

  const pts = data.map((v, i) => [
    (i / (data.length - 1)) * width,
    height - pad - ((v - min) / range) * (height - pad * 2),
  ]);

  const line = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
  const area = `${line} L${width},${height} L0,${height}Z`;
  const color = positive ? '#10b981' : '#f43f5e';

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{ display: 'block', overflow: 'visible' }}>
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%"   stopColor={color} stopOpacity={0.25} />
          <stop offset="100%" stopColor={color} stopOpacity={0} />
        </linearGradient>
      </defs>
      <path d={area} fill={`url(#${gradId})`} />
      <path d={line} fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
