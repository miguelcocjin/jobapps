import { useMemo } from 'react'
import { useSettings } from '../hooks/useSettings'

const WIDTH = 960
const HEIGHT = 560
const NODE_W = 16
const MARGIN_X = 24
const TOP = 48
const BOTTOM = 36

const STAGE_COLORS = [
  '#818cf8',
  '#7d8bf8',
  '#8d80f9',
  '#9d76f9',
  '#ad6df9',
  '#c260f8',
  '#dc55f5',
  '#22c55e',
]
const REJECT_COLOR = '#f87171'

const stageColor = (i) => STAGE_COLORS[Math.min(i, STAGE_COLORS.length - 1)]

function wrapLabel(text, maxChars = 16) {
  if (text.length <= maxChars) return [text]
  const words = text.split(' ')
  const lines = ['']
  for (const word of words) {
    const current = lines[lines.length - 1]
    if (current && `${current} ${word}`.length > maxChars) lines.push(word)
    else lines[lines.length - 1] = current ? `${current} ${word}` : word
  }
  if (lines.length > 2) {
    return [lines[0], lines.slice(1).join(' ')]
  }
  return lines
}

function buildSankey(applications, stages, activeStatus) {
  const stageIdx = (a) => {
    const i = stages.indexOf(a.stage)
    return i === -1 ? 0 : i
  }
  const reached = stages.map((_, i) => applications.filter((a) => stageIdx(a) >= i).length)
  const rejectedAt = stages.map((_, i) =>
    applications.filter((a) => stageIdx(a) === i && a.status !== activeStatus).length,
  )
  const activeAt = stages.map((_, i) =>
    applications.filter((a) => stageIdx(a) === i && a.status === activeStatus).length,
  )
  const total = reached[0]
  if (!total) return null

  const availH = HEIGHT - TOP - BOTTOM
  const scale = availH / total
  const n = stages.length
  const colW = n > 1 ? (WIDTH - 2 * MARGIN_X - NODE_W) / (n - 1) : 0

  const columns = stages.map((stage, i) => {
    const h = reached[i] * scale
    const rh = rejectedAt[i] > 0 ? Math.max(rejectedAt[i] * scale, 2) : 0
    return {
      stage,
      i,
      count: reached[i],
      rejected: rejectedAt[i],
      active: activeAt[i],
      x: MARGIN_X + i * colW,
      h,
      rh,
      ry: TOP + h - rh,
      color: stageColor(i),
      label: wrapLabel(stage),
    }
  })

  const ribbons = []
  for (let i = 0; i < n - 1; i++) {
    if (reached[i + 1] === 0) continue
    ribbons.push({
      i,
      x: columns[i].x + NODE_W,
      w: colW - NODE_W,
      h: reached[i + 1] * scale,
      value: reached[i + 1],
      from: stages[i],
      to: stages[i + 1],
    })
  }

  return { columns, ribbons }
}

function ColumnLabel({ column, isFirst, isLast }) {
  const anchor = isFirst ? 'start' : isLast ? 'end' : 'middle'
  const x = isFirst ? column.x : isLast ? column.x + NODE_W : column.x + NODE_W / 2
  const lines = column.label
  const firstY = TOP - 10 - (lines.length - 1) * 13
  return (
    <text className="sankey-label" x={x} y={firstY} textAnchor={anchor}>
      {lines.map((line, i) => (
        <tspan key={i} x={x} dy={i === 0 ? 0 : 13}>
          {line}
        </tspan>
      ))}
    </text>
  )
}

export default function SankeyChart({ applications }) {
  const { stages, statuses } = useSettings()
  const activeStatus = statuses[0]
  const sankey = useMemo(() => buildSankey(applications, stages, activeStatus), [applications, stages, activeStatus])
  if (!sankey) return null
  const { columns, ribbons } = sankey
  const n = columns.length

  return (
    <svg className="sankey" viewBox={`0 0 ${WIDTH} ${HEIGHT}`} role="img" aria-label="Recruitment stage flows">
      <defs>
        {columns.map((column) => (
          <linearGradient key={column.i} id={`sankey-grad-${column.i}`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor={column.color} />
            <stop offset="100%" stopColor={stageColor(column.i + 1)} />
          </linearGradient>
        ))}
      </defs>

      {ribbons.map((ribbon) => (
        <rect
          key={ribbon.i}
          x={ribbon.x}
          y={TOP}
          width={ribbon.w}
          height={ribbon.h}
          fill={`url(#sankey-grad-${ribbon.i})`}
          opacity={0.3}
        >
          <title>
            {ribbon.from} → {ribbon.to}: {ribbon.value}
          </title>
        </rect>
      ))}

      {columns.map((column) => (
        <g key={column.stage}>
          <rect x={column.x} y={TOP} width={NODE_W} height={column.h} rx={3} fill={column.color}>
            <title>
              {column.stage}: {column.count} reached · {column.active} {activeStatus.toLowerCase()} here
            </title>
          </rect>
          {column.rh > 0 && (
            <rect x={column.x} y={column.ry} width={NODE_W} height={column.rh} fill={REJECT_COLOR}>
              <title>
                Rejected at {column.stage}: {column.rejected}
              </title>
            </rect>
          )}
          <ColumnLabel column={column} isFirst={column.i === 0} isLast={column.i === n - 1} />
          {column.rh >= 13 && (
            <text
              className="sankey-reject-count"
              x={column.x + NODE_W / 2}
              y={column.ry + column.rh / 2 + 3.5}
              textAnchor="middle"
            >
              {column.rejected}
            </text>
          )}
          <text
            className="sankey-count"
            x={column.i === n - 1 ? column.x + NODE_W : column.i === 0 ? column.x : column.x + NODE_W / 2}
            y={TOP + column.h + 16}
            textAnchor={column.i === n - 1 ? 'end' : column.i === 0 ? 'start' : 'middle'}
          >
            {column.count}
          </text>
        </g>
      ))}
    </svg>
  )
}
