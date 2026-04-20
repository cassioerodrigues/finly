import { useState, useMemo, useEffect, useRef } from 'react';
import Icon from './icons.jsx';
import { BRLn, categories } from '../data/data.js';

// Shared UI primitives
const cls = (...a) => a.filter(Boolean).join(' ');

// Logo
export const FinlyLogo = ({ size = 22 }) => (
  <div className="finly-logo" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <rect x="2" y="2" width="20" height="20" rx="6" fill="#0B0B0C"/>
      <path d="M7 17V8.5a2 2 0 0 1 2-2h6" stroke="#F5F5F2" strokeWidth="1.8" strokeLinecap="round"/>
      <path d="M7 12h6" stroke="#F5F5F2" strokeWidth="1.8" strokeLinecap="round"/>
      <circle cx="16.5" cy="16.5" r="2.2" fill="#34D399"/>
    </svg>
    <span style={{ fontFamily: 'var(--font-display)', fontSize: 18, fontWeight: 600, letterSpacing: '-0.02em' }}>Finly</span>
  </div>
);

// Avatar with initials
export const Avatar = ({ name, size = 28, bg }) => {
  const initials = name.split(' ').map(p => p[0]).slice(0, 2).join('').toUpperCase();
  return (
    <div style={{
      width: size, height: size, borderRadius: '50%',
      background: bg || '#E7E5E0', color: '#1E1E1E',
      display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
      fontSize: size * 0.38, fontWeight: 600, letterSpacing: '0.02em',
      flexShrink: 0,
    }}>{initials}</div>
  );
};

// Amount — tabular, colored by sign
export const Amount = ({ value, size = 14, dim = false, forceSign = false }) => {
  const pos = value >= 0;
  const color = dim ? 'var(--text-dim)' : pos ? 'var(--pos)' : 'var(--text)';
  const sign = forceSign ? (pos ? '+' : '−') : (pos ? '' : '−');
  const abs = Math.abs(value);
  return (
    <span style={{ fontFamily: 'var(--font-mono)', fontVariantNumeric: 'tabular-nums', fontFeatureSettings: '"tnum"', fontSize: size, color, whiteSpace: 'nowrap', fontWeight: 500, letterSpacing: '-0.01em' }}>
      {sign}R$ {BRLn(abs)}
    </span>
  );
};

// Chip / tag
export const Chip = ({ children, tone = 'default', size = 'sm' }) => {
  const tones = {
    default: { bg: '#F0EFEA', fg: '#3A3A38' },
    pos:     { bg: '#E6F5EC', fg: '#0F6B3D' },
    neg:     { bg: '#FBEAE7', fg: '#8A2418' },
    info:    { bg: '#EAEEF8', fg: '#26407A' },
    warn:    { bg: '#FBF1DF', fg: '#7A5610' },
    mute:    { bg: 'transparent', fg: '#8B8B85', border: '1px solid #E4E2DC' },
  };
  const t = tones[tone] || tones.default;
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 4,
      padding: size === 'xs' ? '2px 6px' : '3px 8px',
      background: t.bg, color: t.fg, border: t.border || 'none',
      borderRadius: 999, fontSize: size === 'xs' ? 10.5 : 11.5,
      fontWeight: 500, letterSpacing: '0.01em',
    }}>{children}</span>
  );
};

// Category dot
export const CatDot = ({ cat, size = 28 }) => {
  const c = categories[cat];
  if (!c) return null;
  const palette = {
    mercado: '#10B981', restaurante: '#D97706', transporte: '#0EA5E9',
    moradia: '#2A3AA8', lazer: '#EC4899', saude: '#14B8A6',
    assinatura: '#7C3AED', educacao: '#F59E0B', vestuario: '#E11D48',
    salario: '#0F6B3D', freelance: '#0F6B3D', rendimento: '#0F6B3D', reembolso: '#0F6B3D',
    transferencia: '#6366F1',
  };
  const bg = palette[cat] || '#888';
  return (
    <div style={{
      width: size, height: size, borderRadius: 8,
      background: `${bg}1E`, color: bg,
      display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
      flexShrink: 0,
    }}>
      <Icon name={c.icon} size={size * 0.55} stroke={1.7} />
    </div>
  );
};

// Small spark/bar chart — custom SVG, no deps
export const CashflowChart = ({ data, height = 140, showAxis = true }) => {
  const max = Math.max(...data.map(d => Math.max(d.inc, d.out)));
  const w = 640;
  const pad = { l: 44, r: 8, t: 12, b: 24 };
  const iw = w - pad.l - pad.r;
  const ih = height - pad.t - pad.b;
  const bw = iw / data.length;
  const yTicks = [0, max * 0.5, max];
  return (
    <svg viewBox={`0 0 ${w} ${height}`} style={{ width: '100%', height: 'auto', display: 'block' }}>
      {/* gridlines */}
      {showAxis && yTicks.map((t, i) => {
        const y = pad.t + ih - (t / max) * ih;
        return (
          <g key={i}>
            <line x1={pad.l} y1={y} x2={w - pad.r} y2={y} stroke="#E9E7E1" strokeWidth="1" strokeDasharray={i === 0 ? '' : '2 3'}/>
            <text x={pad.l - 6} y={y + 3} fill="#A8A69E" fontSize="10" textAnchor="end" fontFamily="var(--font-mono)">
              {t >= 1000 ? (t/1000).toFixed(1) + 'k' : Math.round(t)}
            </text>
          </g>
        );
      })}
      {data.map((d, i) => {
        const x = pad.l + i * bw;
        const incH = (d.inc / max) * ih;
        const outH = (d.out / max) * ih;
        const barW = Math.max(3, bw * 0.34);
        return (
          <g key={i}>
            <rect x={x + bw * 0.5 - barW - 1} y={pad.t + ih - incH} width={barW} height={incH} fill="#10B981" rx="2" />
            <rect x={x + bw * 0.5 + 1}        y={pad.t + ih - outH} width={barW} height={outH} fill="#2A3AA8" rx="2" />
            {showAxis && i % 3 === 0 && (
              <text x={x + bw * 0.5} y={height - 8} fill="#A8A69E" fontSize="10" textAnchor="middle" fontFamily="var(--font-mono)">{d.d}</text>
            )}
          </g>
        );
      })}
    </svg>
  );
};

// Donut chart for categories
export const CategoryDonut = ({ items, size = 180, stroke = 18 }) => {
  const total = items.reduce((s, x) => s + x.value, 0);
  const r = (size - stroke) / 2;
  const C = 2 * Math.PI * r;
  let acc = 0;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <circle cx={size/2} cy={size/2} r={r} stroke="#F0EFEA" strokeWidth={stroke} fill="none" />
      {items.map((it, i) => {
        const frac = it.value / total;
        const len = C * frac;
        const off = C * acc;
        acc += frac;
        return (
          <circle key={i} cx={size/2} cy={size/2} r={r}
            stroke={it.color} strokeWidth={stroke} fill="none"
            strokeDasharray={`${len} ${C}`}
            strokeDashoffset={-off}
            transform={`rotate(-90 ${size/2} ${size/2})`}
            strokeLinecap="butt"
          />
        );
      })}
    </svg>
  );
};

// Segmented control
export const Segmented = ({ value, onChange, options }) => (
  <div className="segmented">
    {options.map(o => (
      <button key={o.value} className={cls('seg-btn', value === o.value && 'active')} onClick={() => onChange(o.value)}>
        {o.label}
      </button>
    ))}
  </div>
);

export { cls };
