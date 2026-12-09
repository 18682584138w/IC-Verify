import {
  Activity,
  BookOpen,
  Boxes,
  Braces,
  Cable,
  ChevronRight,
  Cpu,
  ExternalLink,
  Layers3,
  Network,
  Radio,
  Waypoints,
} from 'lucide-react'
import { refs } from './data/reference'
import type { Protocol } from './data/types'
export const pIcons = {
  APB: Cable,
  AHB: Waypoints,
  AXI4: Layers3,
  CHI: Network,
}
export const pKeys: Protocol[] = ['APB', 'AHB', 'AXI4', 'CHI']
export const href = (path: string) => '#/' + path
export function go(path: string) {
  location.hash = '/' + path
}
export function getLocal<T>(key: string, fallback: T): T {
  try {
    return JSON.parse(localStorage.getItem('hub-' + key) || 'null') ?? fallback
  } catch {
    return fallback
  }
}
export function putLocal(key: string, value: unknown) {
  try {
    localStorage.setItem('hub-' + key, JSON.stringify(value))
  } catch {
    /* Storage can be unavailable in private mode. */
  }
}
export function Badge({ p }: { p: string }) {
  return <span className={'badge ' + p}>{p}</span>
}
export function Sources({ ids, section }: { ids: string[]; section?: string }) {
  return (
    <section className="sources">
      <h3>
        <BookOpen size={17} /> 参考资料
      </h3>
      {section && <p>本节定位 · {section}</p>}
      {[...new Set(ids)].map((id) => (
        <a key={id} href={refs[id][3]} target="_blank" rel="noreferrer">
          <span>
            <strong>{refs[id][0]}</strong>
            <small>
              {refs[id][1]} · {refs[id][2]}
            </small>
          </span>
          <ExternalLink size={15} />
        </a>
      ))}
    </section>
  )
}
export function Heading({
  title,
  sub,
  children,
}: {
  title: string
  sub?: string
  children?: React.ReactNode
}) {
  return (
    <div className="heading">
      <div>
        <h1>{title}</h1>
        {sub && <p>{sub}</p>}
      </div>
      {children}
    </div>
  )
}
export function TopicLink({
  path,
  title,
  sub,
}: {
  path: string
  title: string
  sub?: string
}) {
  return (
    <a className="row-link" href={href(path)}>
      <span>
        <strong>{title}</strong>
        {sub && <small>{sub}</small>}
      </span>
      <ChevronRight size={16} />
    </a>
  )
}
export const toolItems = [
  {
    path: 'signals',
    name: '信号速查',
    desc: '按协议检索接口信号与定义',
    icon: Activity,
    c: 'purple',
  },
  {
    path: 'timing',
    name: '时序图解',
    desc: '逐周期查看传输与握手过程',
    icon: Radio,
    c: 'blue',
  },
  {
    path: 'calculator',
    name: 'Burst 计算器',
    desc: '计算突发地址与有效字节',
    icon: Braces,
    c: 'orange',
  },
  {
    path: 'compare',
    name: '协议对比',
    desc: '横向比较协议特性与场景',
    icon: Boxes,
    c: 'green',
  },
]
export function Topology() {
  return (
    <svg
      className="topology"
      viewBox="0 0 600 232"
      role="img"
      aria-label="典型 SoC 中，CPU 通过一致性互联连接内存，DMA 经 AXI4 访问内存，MCU 经 AHB 和 APB 桥连接外设。"
    >
      <defs>
        <pattern id="dots" width="12" height="12" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r=".9" fill="currentColor" opacity=".18" />
        </pattern>
      </defs>
      <rect width="600" height="232" fill="url(#dots)" />
      <g fill="none" strokeWidth="2">
        <path d="M107 64v40h85" stroke="#c38a41" />
        <path d="M300 64v40" stroke="#9374c9" />
        <path d="M490 65v39h-75" stroke="#608bc4" />
        <path d="M168 131v36" stroke="#638bd4" />
        <path d="M400 131v39h87" stroke="#40a88a" />
      </g>
      {[
        [107, 104, '#c38a41'],
        [300, 104, '#9374c9'],
        [490, 104, '#608bc4'],
        [168, 162, '#638bd4'],
        [400, 170, '#40a88a'],
      ].map(([x, y, c]) => (
        <circle key={x} cx={x} cy={y} r="3.7" fill={String(c)} />
      ))}
      {(
        [
          [45, 24, 124, 40, 'CPU 集群', '#c38a41', Cpu],
          [238, 24, 124, 40, 'DMA 引擎', '#9374c9', Layers3],
          [428, 24, 124, 40, 'MCU', '#608bc4', Cpu],
          [92, 167, 150, 38, '内存控制器', '#9374c9', Boxes],
          [433, 153, 134, 36, 'APB 外设', '#40a88a', Cable],
        ] as const
      ).map(([x, y, width, height, label, color, Icon]) => (
        <g key={label}>
          <rect
            x={x}
            y={y}
            width={width}
            height={height}
            rx="6"
            fill="var(--panel)"
            stroke={color}
            strokeOpacity=".6"
          />
          <Icon x={x + 13} y={y + 10} width="18" height="18" color={color} />
          <text
            x={x + width / 2 + 10}
            y={y + height / 2 + 5}
            textAnchor="middle"
            fill="var(--text)"
            fontSize="14"
          >
            {label}
          </text>
        </g>
      ))}
      <rect
        x="151"
        y="93"
        width="301"
        height="38"
        rx="6"
        fill="var(--soft-purple)"
        stroke="#9a85cf"
      />
      <text
        x="300"
        y="117"
        textAnchor="middle"
        fontSize="14"
        fill="var(--accent)"
      >
        SoC 互联与协议桥接
      </text>
      {[
        [113, 86, 'CHI', '#ac7127'],
        [307, 86, 'AXI4', '#8052c9'],
        [499, 86, 'AHB', '#397acb'],
        [405, 156, 'APB', '#268b6a'],
      ].map(([x, y, t, c]) => (
        <text
          key={t}
          x={x}
          y={y}
          fill={String(c)}
          fontFamily="monospace"
          fontSize="11"
        >
          {t}
        </text>
      ))}
    </svg>
  )
}
