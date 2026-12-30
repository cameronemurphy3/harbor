import { formatCurrency } from '../engine/format.ts';
import type { GrowthPoint } from '../engine/wealth.ts';

interface CompoundChartProps {
  points: GrowthPoint[];
}

export function CompoundChart({ points }: CompoundChartProps) {
  if (points.length < 2) return null;

  const width = 420;
  const height = 190;
  const padLeft = 48;
  const padRight = 14;
  const padTop = 14;
  const padBottom = 28;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const maxYear = points[points.length - 1].year;
  const maxVal = Math.max(1000, ...points.map((p) => p.balance));

  const x = (year: number) => padLeft + (year / maxYear) * plotW;
  const y = (val: number) => padTop + plotH - (val / maxVal) * plotH;

  const balanceLine = points
    .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${x(p.year).toFixed(1)} ${y(p.balance).toFixed(1)}`)
    .join(' ');
  const balanceArea = `${balanceLine} L ${x(maxYear).toFixed(1)} ${(padTop + plotH).toFixed(1)} L ${x(0).toFixed(1)} ${(padTop + plotH).toFixed(1)} Z`;

  const contribLine = points
    .map(
      (p, idx) =>
        `${idx === 0 ? 'M' : 'L'} ${x(p.year).toFixed(1)} ${y(p.contributed).toFixed(1)}`,
    )
    .join(' ');
  const contribArea = `${contribLine} L ${x(maxYear).toFixed(1)} ${(padTop + plotH).toFixed(1)} L ${x(0).toFixed(1)} ${(padTop + plotH).toFixed(1)} Z`;

  const yTicks = [0, 0.5, 1].map((t) => maxVal * t);
  const midYear = Math.round(maxYear / 2);

  return (
    <div style={{ width: '100%' }}>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        width="100%"
        role="img"
        aria-label="Compound growth projection showing your contributions versus total balance"
        style={{ display: 'block', overflow: 'visible' }}
      >
        {yTicks.map((tick, idx) => (
          <g key={idx}>
            <line
              x1={padLeft}
              x2={width - padRight}
              y1={y(tick)}
              y2={y(tick)}
              stroke="#e3dfd5"
              strokeWidth="1"
              strokeDasharray={idx === 0 ? undefined : '3 3'}
            />
            <text
              x={padLeft - 6}
              y={y(tick) + 4}
              textAnchor="end"
              fontSize="10.5"
              fill="#76827c"
            >
              {formatCurrency(tick, { compact: true })}
            </text>
          </g>
        ))}

        <path d={balanceArea} fill="#1b4332" fillOpacity="0.18" />
        <path d={contribArea} fill="#b86c22" fillOpacity="0.22" />
        <path d={balanceLine} fill="none" stroke="#1b4332" strokeWidth="2.5" strokeLinecap="round" />
        <path
          d={contribLine}
          fill="none"
          stroke="#b86c22"
          strokeWidth="2"
          strokeDasharray="5 4"
        />

        <circle
          cx={x(maxYear)}
          cy={y(points[points.length - 1].balance)}
          r="4.5"
          fill="#1b4332"
        />

        <text x={padLeft} y={height - 6} fontSize="10.5" fill="#76827c">
          Today
        </text>
        <text x={x(midYear)} y={height - 6} textAnchor="middle" fontSize="10.5" fill="#76827c">
          Yr {midYear}
        </text>
        <text x={width - padRight} y={height - 6} textAnchor="end" fontSize="10.5" fill="#76827c">
          Yr {maxYear}
        </text>
      </svg>

      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          gap: 16,
          fontSize: 11.5,
          color: 'var(--text-secondary)',
          marginTop: 6,
        }}
      >
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
          <span style={{ width: 10, height: 10, borderRadius: 3, background: '#1b4332' }} />
          Total with growth
        </span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
          <span style={{ width: 10, height: 10, borderRadius: 3, background: '#b86c22' }} />
          What you put in
        </span>
      </div>
    </div>
  );
}
