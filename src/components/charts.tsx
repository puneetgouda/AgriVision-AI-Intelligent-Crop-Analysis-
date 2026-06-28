// Lightweight SVG-based charts - no external dependencies

type LineChartProps = {
  data: { label: string; value: number }[];
  height?: number;
  color?: string;
  unit?: string;
};

export function LineChart({ data, height = 200, color = '#16a34a', unit = '' }: LineChartProps) {
  const width = 600;
  const padding = { top: 20, right: 20, bottom: 30, left: 40 };
  const chartW = width - padding.left - padding.right;
  const chartH = height - padding.top - padding.bottom;

  const values = data.map((d) => d.value);
  const maxVal = Math.max(...values, 1);
  const minVal = Math.min(...values, 0);
  const range = maxVal - minVal || 1;

  const points = data.map((d, i) => {
    const x = padding.left + (i / (data.length - 1)) * chartW;
    const y = padding.top + chartH - ((d.value - minVal) / range) * chartH;
    return { x, y, ...d };
  });

  const pathD = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
  const areaD = `${pathD} L ${points[points.length - 1].x} ${padding.top + chartH} L ${points[0].x} ${padding.top + chartH} Z`;

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full" style={{ height }}>
      <defs>
        <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.25" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      {[0, 0.25, 0.5, 0.75, 1].map((t) => (
        <line
          key={t}
          x1={padding.left}
          x2={width - padding.right}
          y1={padding.top + chartH * t}
          y2={padding.top + chartH * t}
          stroke="#f3f4f6"
          strokeWidth="1"
        />
      ))}
      <path d={areaD} fill="url(#areaGrad)" />
      <path d={pathD} fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      {points.map((p, i) => (
        <g key={i}>
          <circle cx={p.x} cy={p.y} r="4" fill="white" stroke={color} strokeWidth="2" />
          <text x={p.x} y={height - 8} textAnchor="middle" className="fill-gray-400" style={{ fontSize: 10 }}>
            {p.label}
          </text>
        </g>
      ))}
      <text x={padding.left} y={padding.top - 6} className="fill-gray-400" style={{ fontSize: 10 }}>
        {maxVal.toFixed(0)}{unit}
      </text>
    </svg>
  );
}

type BarChartProps = {
  data: { label: string; value: number; color?: string }[];
  height?: number;
  unit?: string;
};

export function BarChart({ data, height = 200, unit = '' }: BarChartProps) {
  const maxVal = Math.max(...data.map((d) => d.value), 1);
  return (
    <div className="flex items-end justify-between gap-2" style={{ height }}>
      {data.map((d, i) => (
        <div key={i} className="flex-1 flex flex-col items-center gap-2">
          <span className="text-xs font-semibold text-gray-700">
            {d.value.toFixed(0)}{unit}
          </span>
          <div className="w-full flex-1 flex items-end">
            <div
              className="w-full rounded-t-lg transition-all duration-700 ease-out hover:opacity-80"
              style={{
                height: `${(d.value / maxVal) * 100}%`,
                backgroundColor: d.color || '#16a34a',
                minHeight: '4px',
              }}
            />
          </div>
          <span className="text-xs text-gray-500 text-center truncate w-full">{d.label}</span>
        </div>
      ))}
    </div>
  );
}

type DonutChartProps = {
  data: { label: string; value: number; color: string }[];
  size?: number;
};

export function DonutChart({ data, size = 160 }: DonutChartProps) {
  const total = data.reduce((s, d) => s + d.value, 0) || 1;
  const radius = size / 2 - 20;
  const cx = size / 2;
  const cy = size / 2;
  const circumference = 2 * Math.PI * radius;

  let offset = 0;
  const segments = data.map((d) => {
    const pct = d.value / total;
    const dash = pct * circumference;
    const seg = {
      color: d.color,
      dasharray: `${dash} ${circumference - dash}`,
      dashoffset: -offset,
    };
    offset += dash;
    return seg;
  });

  return (
    <div className="flex items-center gap-4">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle cx={cx} cy={cy} r={radius} fill="none" stroke="#f3f4f6" strokeWidth="16" />
        {segments.map((s, i) => (
          <circle
            key={i}
            cx={cx}
            cy={cy}
            r={radius}
            fill="none"
            stroke={s.color}
            strokeWidth="16"
            strokeDasharray={s.dasharray}
            strokeDashoffset={s.dashoffset}
            transform={`rotate(-90 ${cx} ${cy})`}
            strokeLinecap="round"
          />
        ))}
        <text x={cx} y={cy - 4} textAnchor="middle" className="fill-gray-900 font-bold" style={{ fontSize: 20 }}>
          {total}
        </text>
        <text x={cx} y={cy + 14} textAnchor="middle" className="fill-gray-400" style={{ fontSize: 10 }}>
          Total
        </text>
      </svg>
      <div className="space-y-2">
        {data.map((d, i) => (
          <div key={i} className="flex items-center gap-2 text-sm">
            <span className="w-3 h-3 rounded-full" style={{ backgroundColor: d.color }} />
            <span className="text-gray-600">{d.label}</span>
            <span className="text-gray-900 font-semibold ml-auto">{d.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

type GaugeProps = {
  value: number;
  max?: number;
  label: string;
  color?: string;
};

export function Gauge({ value, max = 100, label, color = '#16a34a' }: GaugeProps) {
  const pct = Math.min((value / max) * 100, 100);
  const angle = (pct / 100) * 180 - 90;
  const radius = 70;
  const cx = 90;
  const cy = 90;

  return (
    <div className="flex flex-col items-center">
      <svg width="180" height="110" viewBox="0 0 180 110">
        <path
          d={`M 20 90 A ${radius} ${radius} 0 0 1 160 90`}
          fill="none"
          stroke="#f3f4f6"
          strokeWidth="14"
          strokeLinecap="round"
        />
        <path
          d={`M 20 90 A ${radius} ${radius} 0 0 1 160 90`}
          fill="none"
          stroke={color}
          strokeWidth="14"
          strokeLinecap="round"
          strokeDasharray={`${(pct / 100) * Math.PI * radius} ${Math.PI * radius}`}
        />
        <line
          x1={cx}
          y1={cy}
          x2={cx + 55 * Math.cos((angle * Math.PI) / 180)}
          y2={cy + 55 * Math.sin((angle * Math.PI) / 180)}
          stroke="#374151"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <circle cx={cx} cy={cy} r="6" fill="#374151" />
      </svg>
      <p className="text-2xl font-display font-bold text-gray-900 -mt-2">{Math.round(value)}</p>
      <p className="text-xs text-gray-500">{label}</p>
    </div>
  );
}
