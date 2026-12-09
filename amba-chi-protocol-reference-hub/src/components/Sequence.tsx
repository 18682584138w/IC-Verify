import { useId } from 'react'
type Event = [string, string, string, string]
export function Sequence({
  events,
  step,
  select,
}: {
  events: Event[]
  step: number
  select: (n: number) => void
}) {
  const id = useId().replace(/:/g, ''),
    nodes = [...new Set(events.flatMap(([a, b]) => [a, b]))],
    height = 60 + events.length * 52
  const x = (n: string) => 70 + nodes.indexOf(n) * (510 / (nodes.length - 1))
  return (
    <div className="wave-scroll">
      <svg
        className="sequence"
        viewBox={'0 0 650 ' + height}
        role="img"
        aria-label="CHI 事务消息顺序，箭头指向接收节点"
      >
        <defs>
          {['active', 'normal'].map((t) => (
            <marker
              key={t}
              id={id + t}
              markerWidth="8"
              markerHeight="8"
              refX="7"
              refY="4"
              orient="auto"
            >
              <path
                d="M0 0 L8 4 L0 8z"
                fill={t === 'active' ? 'var(--accent)' : 'var(--muted)'}
              />
            </marker>
          ))}
        </defs>
        {nodes.map((n) => (
          <g key={n}>
            <rect
              x={x(n) - 43}
              y="8"
              rx="6"
              width="86"
              height="27"
              fill="var(--soft-purple)"
            />
            <text x={x(n)} y="26" textAnchor="middle">
              {n}
            </text>
            <line
              x1={x(n)}
              y1="36"
              x2={x(n)}
              y2={height - 6}
              stroke="var(--faint)"
              strokeDasharray="3 4"
            />
          </g>
        ))}
        {events.map(([from, to, ch, msg], i) => {
          const y = 62 + i * 52,
            current = i === step
          return (
            <g key={i} onClick={() => select(i)} style={{ cursor: 'pointer' }}>
              <rect
                x="1"
                y={y - 19}
                width="648"
                height="45"
                rx="5"
                fill={current ? 'var(--soft-purple)' : 'transparent'}
              />
              <text
                textAnchor="middle"
                x={(x(from) + x(to)) / 2}
                y={y}
                fill={current ? 'var(--accent)' : 'var(--text)'}
              >
                {ch} · {msg}
              </text>
              <line
                x1={x(from)}
                y1={y + 11}
                x2={x(to)}
                y2={y + 11}
                stroke={current ? 'var(--accent)' : 'var(--muted)'}
                strokeWidth="2"
                markerEnd={'url(#' + id + (current ? 'active' : 'normal') + ')'}
              />
            </g>
          )
        })}
      </svg>
    </div>
  )
}
