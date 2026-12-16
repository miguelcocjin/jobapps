import { useMemo } from 'react'
import { useSettings } from '../hooks/useSettings'

const WIDTH = 960
const HEIGHT = 560
const NODE_W = 14
const MARGIN_X = 70
const REJECTED_X = WIDTH - 150
const TOP = 44
const BOTTOM = 36
const GAP = 14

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

function ribbonPath(x0, x1, y0, y1, h) {
  const mx = (x0 + x1) / 2
  return [
    `M ${x0},${y0}`,
    `C ${mx},${y0} ${mx},${y1} ${x1},${y1}`,
    `L ${x1},${y1 + h}`,
    `C ${mx},${y1 + h} ${mx},${y0 + h} ${x0},${y0 + h}`,
    'Z',
  ].join(' ')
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
  const total = applications.length
  if (total === 0) return null

  const rejectedNodesData = stages.map((stage, i) => ({ stage, i, count: rejectedAt[i] })).filter(
    (n) => n.count > 0,
  )
  const rejectedTotal = rejectedNodesData.reduce((s, n) => s + n.count, 0)

  const availH = HEIGHT - TOP - BOTTOM
  let scale = availH / total
  if (rejectedTotal > 0) {
    scale = Math.min(scale, (availH - Math.max(0, rejectedNodesData.length - 1) * GAP) / rejectedTotal)
  }

  const colW = stages.length > 1 ? (WIDTH - 2 * MARGIN_X - NODE_W) / (stages.length - 1) : 0
  const x = (i) => MARGIN_X + i * colW

  const leftNodes = stages.map((stage, i) => {
    const h = reached[i] > 0 ? Math.max(reached[i] * scale, 3) : 0
    return { stage, i, count: reached[i], h, y: TOP + (availH - h) / 2, color: stageColor(i) }
  })
  const rightNodes = rejectedNodesData.map((n) => {
    const h = Math.max(n.count * scale, 3)
    return { ...n, h, y: TOP + (availH - h) / 2 }
  })

  const byStage = new Map(rightNodes.map((n) => [n.i, n]))
  const links = []
  for (const node of leftNodes) {
    if (node.h === 0) continue
    let srcOffset = 0
    const next = leftNodes[node.i + 1]
    if (next && next.count > 0) {
      const h = Math.max(next.count * scale, 3)
      links.push({
        kind: 'advance',
        value: next.count,
        path: ribbonPath(x(node.i) + NODE_W, x(next.i), node.y + srcOffset, next.y, h),
        color: node.color,
        title: `${node.stage} → ${next.stage}: ${next.count}`,
      })
      srcOffset += h
    }
    const rej = byStage.get(node.i)
    if (rej) {
      const h = Math.max(rej.count * scale, 3)
      links.push({
        kind: 'reject',
        value: rej.count,
        path: ribbonPath(x(node.i) + NODE_W, REJECTED_X, node.y + srcOffset, rej.y, h),
        color: REJECT_COLOR,
        title: `Rejected at ${node.stage}: ${rej.count}`,
      })
    }
  }

  return { leftNodes, rightNodes, links, activeAt, x }
}

export default function SankeyChart({ applications }) {
  const { stages, statuses } = useSettings()
  const activeStatus = statuses[0]
  const sankey = useMemo(() => buildSankey(applications, stages, activeStatus), [applications, stages, activeStatus])
  if (!sankey) return null
  const { leftNodes, rightNodes, links, activeAt, x } = sankey

  return (
    <svg className="sankey" viewBox={`0 0 ${WIDTH} ${HEIGHT}`} role="img" aria-label="Recruitment stage flows">
      <defs>
        {leftNodes.map((node) => (
          <linearGradient key={node.i} id={`sankey-grad-${node.i}`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor={stageColor(node.i)} />
            <stop offset="100%" stopColor={stageColor(node.i + 1)} />
          </linearGradient>
        ))}
      </defs>

      {links.map((link, i) => (
        <path key={i} d={link.path} fill={link.color} opacity={link.kind === 'reject' ? 0.16 : 0.32}>
          <title>{link.title}</title>
        </path>
      ))}

      {leftNodes.map((node) =>
        node.h === 0 ? null : (
          <g key={node.stage}>
            <rect x={sankey.x(node.i)} y={node.y} width={NODE_W} height={node.h} rx={4} fill={`url(#sankey-grad-${node.i})`}>
              <title>
                {node.stage}: {node.count} reached · {activeAt[node.i]} active here
              </title>
            </rect>
            <text
              className="sankey-label"
              x={sankey.x(node.i) + NODE_W / 2}
              y={node.y - 8}
              textAnchor="middle"
            >
              {node.stage}
            </text>
            <text className="sankey-count" x={sankey.x(node.i) + NODE_W / 2} y={node.y + node.h + 16} textAnchor="middle">
              {node.count}
            </text>
          </g>
        ),
      )}

      {rightNodes.map((node) => (
        <g key={node.stage}>
          <rect x={REJECTED_X} y={node.y} width={NODE_W} height={node.h} rx={4} fill={REJECT_COLOR}>
            <title>
              Rejected at {node.stage}: {node.count}
            </title>
          </rect>
          <text className="sankey-label" x={REJECTED_X + NODE_W / 2} y={node.y - 8} textAnchor="middle">
            Rejected
          </text>
          <text className="sankey-count" x={REJECTED_X + NODE_W / 2} y={node.y + node.h + 16} textAnchor="middle">
            {node.count}
          </text>
        </g>
      ))}
    </svg>
  )
}
