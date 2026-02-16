import { useState, useMemo } from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from 'recharts';

/* ──────────────────────────── helpers ──────────────────────────── */

function formatCurrency(value) {
  if (value >= 1_000_000) return `₪${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000) return `₪${(value / 1_000).toFixed(0)}K`;
  return `₪${value.toFixed(0)}`;
}

function formatFullCurrency(value) {
  return new Intl.NumberFormat('he-IL', {
    style: 'currency',
    currency: 'ILS',
    maximumFractionDigits: 0,
  }).format(value);
}

/* ──────────────────────────── component ──────────────────────────── */

export default function App() {
  const [age, setAge] = useState(30);
  const [monthlySavings, setMonthlySavings] = useState(5000);
  const [currentCapital, setCurrentCapital] = useState(100000);
  const [annualReturn, setAnnualReturn] = useState(7);
  const [monthlyExpenses, setMonthlyExpenses] = useState(15000);

  /* ── calculation ── */
  const { chartData, fireAge, fireCapital, targetCapital } = useMemo(() => {
    const monthlyRate = annualReturn / 100 / 12;
    const targetCap = (monthlyExpenses * 12) / 0.04; // 4 % rule
    const maxAge = 90;
    const data = [];
    let balance = currentCapital;
    let fireHit = null;

    for (let y = age; y <= maxAge; y++) {
      // compound monthly for a year
      for (let m = 0; m < 12; m++) {
        balance = balance * (1 + monthlyRate) + monthlySavings;
      }

      const point = { age: y, balance: Math.round(balance), target: targetCap };
      data.push(point);

      if (!fireHit && balance >= targetCap) {
        fireHit = { age: y, capital: Math.round(balance) };
      }
    }

    return {
      chartData: data,
      fireAge: fireHit?.age ?? null,
      fireCapital: fireHit?.capital ?? null,
      targetCapital: targetCap,
    };
  }, [age, monthlySavings, currentCapital, annualReturn, monthlyExpenses]);

  /* ── input field descriptor ── */
  const fields = [
    { label: 'גיל נוכחי', value: age, set: setAge, min: 18, max: 80, suffix: '' },
    { label: 'חיסכון חודשי', value: monthlySavings, set: setMonthlySavings, min: 0, max: 500000, suffix: '₪', step: 500 },
    { label: 'הון עצמי נוכחי', value: currentCapital, set: setCurrentCapital, min: 0, max: 50000000, suffix: '₪', step: 10000 },
    { label: 'תשואה שנתית צפויה', value: annualReturn, set: setAnnualReturn, min: 0, max: 30, suffix: '%', step: 0.5 },
    { label: 'הוצאה חודשית בפרישה', value: monthlyExpenses, set: setMonthlyExpenses, min: 0, max: 200000, suffix: '₪', step: 500 },
  ];

  /* ── custom tooltip ── */
  const CustomTooltip = ({ active, payload }) => {
    if (!active || !payload?.length) return null;
    const d = payload[0].payload;
    return (
      <div className="bg-navy-800/95 backdrop-blur-sm border border-navy-500/30 rounded-xl px-4 py-3 shadow-xl text-sm text-white">
        <p className="font-bold text-mint-300 mb-1">גיל {d.age}</p>
        <p>הון צבור: <span className="text-mint-400 font-semibold">{formatFullCurrency(d.balance)}</span></p>
        <p>יעד FIRE: <span className="text-navy-200">{formatFullCurrency(d.target)}</span></p>
      </div>
    );
  };

  return (
    <div className="min-h-screen py-8 px-4 flex flex-col items-center" dir="rtl">
      {/* ── Header ── */}
      <header className="text-center mb-10 max-w-2xl">
        <div className="flex items-center justify-center gap-3 mb-3">
          <span className="text-4xl">🏦</span>
          <h1 className="text-3xl md:text-4xl font-extrabold bg-gradient-to-l from-mint-300 to-mint-500 bg-clip-text text-transparent">
            מחשבון הדרך לחופש כלכלי
          </h1>
        </div>
        <p className="text-navy-300 text-sm md:text-base">
          גלה מתי תוכל להפסיק לעבוד — לפי כלל ה-4%
        </p>
      </header>

      {/* ── Main card ── */}
      <div className="w-full max-w-5xl bg-navy-800/60 backdrop-blur-md border border-navy-600/30 rounded-3xl shadow-2xl p-6 md:p-10">
        {/* ── Inputs ── */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-10">
          {fields.map((f) => (
            <label
              key={f.label}
              className="flex flex-col gap-1.5 bg-navy-900/50 border border-navy-600/20 rounded-2xl p-4 transition hover:border-mint-500/40"
            >
              <span className="text-navy-200 text-sm font-medium">{f.label}</span>
              <div className="flex items-center gap-2">
                {f.suffix && f.suffix !== '%' && (
                  <span className="text-mint-400 font-bold text-lg">{f.suffix}</span>
                )}
                <input
                  type="number"
                  value={f.value}
                  min={f.min}
                  max={f.max}
                  step={f.step ?? 1}
                  onChange={(e) => f.set(Number(e.target.value))}
                  className="w-full bg-transparent text-white text-xl font-semibold outline-none placeholder:text-navy-500 border-b-2 border-navy-600 focus:border-mint-400 transition pb-1"
                />
                {f.suffix === '%' && (
                  <span className="text-mint-400 font-bold text-lg">%</span>
                )}
              </div>
            </label>
          ))}

          {/* Target (read-only) */}
          <div className="flex flex-col gap-1.5 bg-mint-900/30 border border-mint-600/30 rounded-2xl p-4">
            <span className="text-mint-300 text-sm font-medium">🎯 יעד FIRE (לפי 4%)</span>
            <span className="text-mint-400 text-xl font-bold mt-1">
              {formatFullCurrency(targetCapital)}
            </span>
          </div>
        </div>

        {/* ── Chart ── */}
        <div className="w-full h-[350px] md:h-[420px] mb-8">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
              <defs>
                <linearGradient id="balanceGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#34d399" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#34d399" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e3254" />
              <XAxis
                dataKey="age"
                stroke="#8499bd"
                tick={{ fill: '#8499bd', fontSize: 12 }}
                label={{ value: 'גיל', position: 'insideBottom', offset: -2, fill: '#8499bd' }}
              />
              <YAxis
                stroke="#8499bd"
                tick={{ fill: '#8499bd', fontSize: 12 }}
                tickFormatter={formatCurrency}
                width={70}
              />
              <Tooltip content={<CustomTooltip />} />

              {/* target line */}
              <ReferenceLine
                y={targetCapital}
                stroke="#f59e0b"
                strokeDasharray="6 4"
                strokeWidth={2}
                label={{
                  value: `יעד FIRE — ${formatCurrency(targetCapital)}`,
                  position: 'top',
                  fill: '#f59e0b',
                  fontSize: 13,
                  fontWeight: 600,
                }}
              />

              {/* FIRE age vertical line */}
              {fireAge && (
                <ReferenceLine
                  x={fireAge}
                  stroke="#34d399"
                  strokeDasharray="4 4"
                  strokeWidth={2}
                  label={{
                    value: `גיל ${fireAge} 🎉`,
                    position: 'top',
                    fill: '#34d399',
                    fontSize: 14,
                    fontWeight: 700,
                  }}
                />
              )}

              <Area
                type="monotone"
                dataKey="balance"
                stroke="#10b981"
                strokeWidth={3}
                fill="url(#balanceGrad)"
                dot={false}
                activeDot={{ r: 6, fill: '#34d399', stroke: '#064e3b', strokeWidth: 2 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* ── Result ── */}
        <div className="text-center">
          {fireAge ? (
            <div className="inline-block bg-gradient-to-l from-mint-900/60 to-navy-800/80 border border-mint-500/30 rounded-2xl px-8 py-6 shadow-lg">
              <p className="text-mint-200 text-base mb-2">לפי חוק ה-4%, תוכל להפסיק לעבוד בגיל</p>
              <p className="text-5xl md:text-6xl font-black text-mint-400 mb-2">{fireAge}</p>
              <p className="text-navy-300 text-sm">
                עם הון צבור של{' '}
                <span className="text-mint-300 font-semibold">{formatFullCurrency(fireCapital)}</span>
              </p>
              <p className="text-navy-400 text-xs mt-3">
                {fireAge <= age
                  ? '🎉 כבר עכשיו! ההון שלך מספיק לפרישה'
                  : `עוד ${fireAge - age} שנים בלבד — אתה יכול!`}
              </p>
            </div>
          ) : (
            <div className="inline-block bg-navy-900/70 border border-red-500/30 rounded-2xl px-8 py-6">
              <p className="text-red-300 text-lg font-semibold mb-1">⚠️ לא נמצא גיל פרישה עד גיל 90</p>
              <p className="text-navy-300 text-sm">
                נסה להגדיל את החיסכון החודשי, להקטין הוצאות, או לבדוק את התשואה הצפויה.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* ── Footer ── */}
      <footer className="mt-8 text-navy-500 text-xs text-center max-w-md">
        * החישוב מבוסס על כלל ה-4% — אם יש לך 25 פעמים את ההוצאות השנתיות שלך, תוכל לחיות מהתשואה.
        התחשיב לצורכי הדגמה בלבד ואינו מהווה ייעוץ פיננסי.
      </footer>
    </div>
  );
}
