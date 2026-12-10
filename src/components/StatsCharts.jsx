import { useMemo } from 'react'
import { Bar, BarChart, Cell, LabelList, ResponsiveContainer, XAxis, YAxis } from 'recharts'
import { formatNumber, formatRating } from '../stats.js'

// Цвета графиков читаются из CSS-токенов темы (src/index.css), HEX в коде нет.
// SVG-атрибут fill не всегда понимает var(), поэтому берём вычисленное значение.
function useTokens() {
  return useMemo(() => {
    const css = getComputedStyle(document.documentElement)
    const read = (name) => css.getPropertyValue(name).trim()
    return {
      primary: read('--primary'),
      pastMonth: read('--chart-3'),
      foreground: read('--foreground'),
      muted: read('--muted-foreground'),
    }
  }, [])
}

const ROW_HEIGHT = 36
const CAFE_LABEL_WIDTH = 120

// Подпись кофейни: от левого края, в одну строку (стандартный тик Recharts переносит и выравнивает вправо)
function CafeTick({ y, payload, fill }) {
  return (
    <text x={0} y={y} dy={4} textAnchor="start" fill={fill} fontSize={13} fontWeight={500}>
      {payload.value}
    </text>
  )
}

// «Где нравится больше»: горизонтальные столбики средней оценки, значение справа
export function CafeRatingChart({ data }) {
  const t = useTokens()
  return (
    <ResponsiveContainer width="100%" height={data.length * ROW_HEIGHT + 8}>
      <BarChart data={data} layout="vertical" margin={{ top: 4, right: 36, bottom: 4, left: 0 }} barCategoryGap={8}>
        <XAxis type="number" domain={[0, 10]} hide />
        <YAxis
          type="category"
          dataKey="cafe"
          width={CAFE_LABEL_WIDTH}
          axisLine={false}
          tickLine={false}
          tick={<CafeTick fill={t.foreground} />}
        />
        <Bar dataKey="average" fill={t.primary} radius={[0, 6, 6, 0]} barSize={18} isAnimationActive={false}>
          <LabelList
            dataKey="average"
            position="right"
            formatter={(v) => formatRating(v)}
            style={{ fill: t.foreground, fontSize: 13, fontWeight: 700 }}
          />
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}

// «Траты по месяцам»: вертикальные столбики, текущий месяц кофейный, остальные светлый кофе
export function MonthlySpendChart({ data }) {
  const t = useTokens()
  return (
    <ResponsiveContainer width="100%" height={180}>
      <BarChart data={data} margin={{ top: 22, right: 4, bottom: 0, left: 4 }} barCategoryGap="22%">
        <XAxis
          dataKey="label"
          axisLine={false}
          tickLine={false}
          interval={0}
          tick={{ fill: t.muted, fontSize: 12, fontWeight: 500 }}
        />
        <YAxis hide domain={[0, 'dataMax']} />
        <Bar dataKey="sum" radius={[6, 6, 0, 0]} maxBarSize={36} isAnimationActive={false}>
          {data.map((m) => (
            <Cell key={m.key} fill={m.isCurrent ? t.primary : t.pastMonth} />
          ))}
          <LabelList
            dataKey="sum"
            position="top"
            formatter={(v) => (v > 0 ? formatNumber(v) : '')}
            style={{ fill: t.foreground, fontSize: 11, fontWeight: 600 }}
          />
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}
