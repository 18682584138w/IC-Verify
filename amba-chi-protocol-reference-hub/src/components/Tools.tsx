import { useEffect, useState } from 'react'
import {
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Pause,
  Play,
  RotateCcw,
  Search,
  X,
} from 'lucide-react'
import { waves } from '../data/timing'
import { signals } from '../data/signals'
import { BeatSimulator } from './BeatSimulator'
import { Sequence } from './Sequence'
import { calculate, type BurstInput } from '../data/burst'
import { guides, glossary } from '../data/reference'
import { Heading, Badge, href, go, pKeys, Sources, TopicLink } from '../ui'
export function Filter({
  value,
  change,
  items = ['全部', ...pKeys],
}: {
  value: string
  change: (s: string) => void
  items?: string[]
}) {
  return (
    <div className="filters">
      {items.map((x) => (
        <button
          key={x}
          className={x === value ? 'selected' : ''}
          onClick={() => change(x)}
        >
          {x}
        </button>
      ))}
    </div>
  )
}
export function Query({
  value,
  change,
  placeholder,
}: {
  value: string
  change: (s: string) => void
  placeholder: string
}) {
  return (
    <label className="query">
      <Search size={17} />
      <input
        value={value}
        onChange={(e) => change(e.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
      />
      {value && (
        <button onClick={() => change('')} aria-label="清除搜索">
          <X size={15} />
        </button>
      )}
    </label>
  )
}
export function Signals({ initial = '全部' }: { initial?: string }) {
  const [p, setP] = useState(initial),
    [q, setQ] = useState('')
  const rows = signals.filter(
    (r) =>
      (p === '全部' || p === r.p) &&
      (r.name + ' ' + r.meaning + ' ' + r.channel)
        .toLowerCase()
        .includes(q.trim().toLowerCase()),
  )
  return (
    <>
      <Heading
        title="信号速查"
        sub="按协议、通道或信号名称检索接口定义，查看有效条件与采样边沿。"
      />
      <div className="surface">
        <Query
          value={q}
          change={setQ}
          placeholder="检索信号名称或功能，如 AWVALID"
        />
        <Filter value={p} change={setP} />
        <small className="muted">{rows.length} 项信号与字段</small>
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                {['信号 / 字段', '协议', '通道', '位宽', '功能'].map((c) => (
                  <th key={c}>{c}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.p + r.name}>
                  <td>
                    <a className="mono" href={href('signal/' + r.name)}>
                      {r.name}
                    </a>
                  </td>
                  <td>
                    <Badge p={r.p} />
                  </td>
                  <td>{r.channel}</td>
                  <td>{r.width}</td>
                  <td>{r.meaning}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!rows.length && (
          <div className="empty">没有匹配的信号，请调整关键词或协议筛选。</div>
        )}
      </div>
    </>
  )
}
export function SignalPage({ name }: { name: string }) {
  const r = signals.find((r) => r.name === name)
  if (!r) return <Heading title="未找到信号" />
  const guide = guides.find((g) => g.name === r.p)!
  return (
    <>
      <Heading title={r.name} sub={r.meaning}>
        <Badge p={r.p} />
      </Heading>
      <section className="surface">
        <h2>接口定义</h2>
        <dl className="definition">
          {[
            ['协议版本', r.version],
            ['所属通道', r.channel],
            ['信号方向', r.dir],
            ['位宽 / bit', r.width],
            ['有效条件', r.when],
            ['采样时机', r.sample],
            ['典型用途', r.usage],
          ].map(([a, b]) => (
            <div key={a}>
              <dt>{a}</dt>
              <dd>{b}</dd>
            </div>
          ))}
        </dl>
        <h3>相关信号</h3>
        <div className="chiplinks">
          {r.related.map((n) => (
            <a href={href('signal/' + n)} key={n}>
              {n}
            </a>
          ))}
        </div>
        <TopicLink path={'timing/' + r.p} title="查看本协议的交互时序" />
        <TopicLink
          path={'signals/' + r.p}
          title={'返回 ' + r.p + ' 信号索引'}
        />
      </section>
      <Sources
        ids={r.name === 'HMASTER' ? ['ahb', 'classic'] : [guide.source]}
        section={
          r.p === 'AXI4'
            ? 'A2 Signal descriptions'
            : r.p === 'CHI'
              ? '第 12 章 Link Layer，通道信号与 flit 格式'
              : '第 2 章 Signal Descriptions'
        }
      />
    </>
  )
}
export function Glossary() {
  const [q, setQ] = useState('')
  const list = glossary.filter((t) =>
    t.slice(0, 3).join(' ').toLowerCase().includes(q.trim().toLowerCase()),
  )
  return (
    <>
      <Heading
        title="术语词典"
        sub="从英文术语或中文释义进入对应的协议知识点。"
      />
      <div className="surface">
        <Query value={q} change={setQ} placeholder="查询英文术语或中文含义" />
        {list.map(([name, cn, desc, path]) => (
          <div className="term" key={name}>
            <h3>
              {name} <small>{cn}</small>
            </h3>
            <p>{desc}</p>
            <a href={href(path)}>
              关联知识点 <ChevronRight size={13} />
            </a>
          </div>
        ))}
        {!list.length && <p className="empty">未找到匹配术语。</p>}
      </div>
    </>
  )
}
export function Timing({
  p = 'APB',
  id,
  embedded = false,
}: {
  p?: string
  id?: string
  embedded?: boolean
}) {
  const list = waves.filter((w) => w.p === p),
    wave = list.find((w) => w.id === id) || list[0] || waves[0]
  const [cycle, setCycle] = useState(0),
    [play, setPlay] = useState(false),
    [zoom, setZoom] = useState(false)
  const count = wave.events?.length || wave.rows[0][1].length
  useEffect(() => {
    setCycle(0)
    setPlay(false)
  }, [wave])
  useEffect(() => {
    if (!play) return
    const timer = setInterval(() => {
      setCycle((c) => Math.min(count - 1, c + 1))
    }, 750)
    return () => clearInterval(timer)
  }, [play, count])
  useEffect(() => {
    if (cycle >= count - 1) setPlay(false)
  }, [cycle, count])
  useEffect(() => {
    if (!zoom) return
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setZoom(false)
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [zoom])
  const left = 105,
    cell = 99,
    ww = left + cell * count + 10,
    height = 69 + wave.rows.length * 36
  const display = (
    <>
      <div className="wave-title">
        <div>
          <Badge p={wave.p} />
          <h2>{wave.title}</h2>
        </div>
        <button
          className="icon-btn"
          aria-label={zoom ? '关闭放大' : '放大时序图'}
          onClick={() => setZoom(!zoom)}
        >
          {zoom ? <X size={18} /> : <Maximize2 size={18} />}
        </button>
      </div>
      <p>{wave.desc}</p>
      {wave.events ? (
        <Sequence
          events={wave.events}
          step={cycle}
          select={(i) => {
            setCycle(i)
            setPlay(false)
          }}
        />
      ) : (
        <div className="wave-scroll">
          <svg
            viewBox={`0 0 ${ww} ${height}`}
            style={{ minWidth: ww * 0.83 }}
            className="wave-svg"
            role="img"
            aria-label={wave.title + '，点击周期可定位'}
          >
            <rect
              x={left + cycle * cell}
              width={cell}
              height={height}
              fill="var(--soft-purple)"
            />
            {Array.from({ length: count + 1 }, (_, i) => (
              <line
                key={i}
                x1={left + i * cell}
                x2={left + i * cell}
                y1="0"
                y2={height}
                stroke="var(--line)"
                strokeDasharray="3 3"
              />
            ))}
            <text x="10" y="48">
              {wave.p === 'APB' ? 'PCLK' : wave.p === 'AHB' ? 'HCLK' : 'ACLK'}
            </text>
            <path
              d={
                Array.from(
                  { length: count },
                  (_, i) =>
                    (i ? 'L' : 'M') +
                    (left + cell * i) +
                    ' 50 v-14 h' +
                    cell / 2 +
                    ' v14 h' +
                    cell / 2,
                ).join(' ') + 'v-14'
              }
              fill="none"
              stroke="var(--muted)"
              strokeWidth="1.7"
            />
            {wave.rows.map(([name, vals], j) => {
              const y = 76 + j * 36,
                isBit =
                  vals.every((v) => v === '0' || v === '1') &&
                  !['RID', 'ARID', 'BID'].includes(name)
              return (
                <g key={name}>
                  <title>
                    {signals.find((r) => r.name === name)?.meaning || name}
                  </title>
                  <text x="10" y={y + 6}>
                    {name}
                  </text>
                  {isBit ? (
                    <path
                      d={vals
                        .map(
                          (v, i) =>
                            (i ? 'L' : 'M') +
                            (left + i * cell) +
                            ' ' +
                            (vals[i - 1] === '1'
                              ? y - 7
                              : i
                                ? y + 8
                                : v === '1'
                                  ? y - 7
                                  : y + 8) +
                            'V' +
                            (v === '1' ? y - 7 : y + 8) +
                            'h' +
                            cell,
                        )
                        .join(' ')}
                      stroke="var(--accent)"
                      strokeWidth="2.3"
                      fill="none"
                    />
                  ) : (
                    vals.map((v, i) => (
                      <g key={i}>
                        <path
                          d={`M${left + i * cell},${y} l5,-9 h${cell - 10} l5,9 -5,9 h-${cell - 10}z`}
                          fill={v === '·' ? 'var(--bg)' : 'var(--soft-purple)'}
                          stroke="var(--muted)"
                        />
                        <text
                          textAnchor="middle"
                          x={left + (i + 0.5) * cell}
                          y={y + 4}
                        >
                          {v}
                        </text>
                      </g>
                    ))
                  )}
                </g>
              )
            })}
            {Array.from({ length: count }, (_, i) => (
              <g key={i}>
                <text x={left + (i + 0.5) * cell} y="17" textAnchor="middle">
                  T{i + 1}
                </text>
                <rect
                  x={left + i * cell}
                  width={cell}
                  height="25"
                  fill="transparent"
                  onClick={() => {
                    setCycle(i)
                    setPlay(false)
                  }}
                  style={{ cursor: 'pointer' }}
                />
              </g>
            ))}
          </svg>
        </div>
      )}
      <div className="player">
        <button
          onClick={() => {
            if (cycle === count - 1) setCycle(0)
            setPlay(!play)
          }}
        >
          {play ? <Pause size={15} /> : <Play size={15} />}{' '}
          {play ? '暂停' : '播放'}
        </button>
        <button
          aria-label="上一步"
          disabled={cycle === 0}
          onClick={() => {
            setPlay(false)
            setCycle(cycle - 1)
          }}
        >
          <ChevronLeft size={16} />
        </button>
        <button
          aria-label="下一步"
          disabled={cycle === count - 1}
          onClick={() => {
            setPlay(false)
            setCycle(cycle + 1)
          }}
        >
          <ChevronRight size={16} />
        </button>
        <input
          aria-label="选择播放位置"
          type="range"
          min="0"
          max={count - 1}
          value={cycle}
          onChange={(e) => {
            setCycle(+e.target.value)
            setPlay(false)
          }}
        />
        <code>
          {cycle + 1} / {count}
        </code>
      </div>
      <p className="hint">
        {wave.events
          ? '按消息先后展示，步骤间无固定时钟间隔。'
          : 'T 表示一个周期，按周期末的上升沿采样。点号表示本例在该周期无有效载荷。'}
      </p>
      {!wave.events && (
        <div className="chiplinks">
          {wave.rows.map(([n, v]) => (
            <a key={n} href={href('signal/' + n)}>
              {n} = {v[cycle]}
            </a>
          ))}
        </div>
      )}
    </>
  )
  if (embedded)
    return (
      <section
        className={'surface wave-box inline-wave' + (zoom ? ' maximized' : '')}
      >
        {display}
        <small className="muted">时序依据 · {wave.ref}</small>
      </section>
    )
  return (
    <>
      <Heading title="时序图解" sub="选择传输场景，播放或逐步查看总线状态。" />
      <div className="surface">
        <Filter items={pKeys} value={p} change={(v) => go('timing/' + v)} />
        <label className="field">
          传输场景
          <select
            value={wave.id}
            onChange={(e) => go('timing/' + p + '/' + e.target.value)}
          >
            {list.map((w) => (
              <option value={w.id} key={w.id}>
                {w.title}
              </option>
            ))}
          </select>
        </label>
      </div>
      <section className={'surface wave-box' + (zoom ? ' maximized' : '')}>
        {display}
      </section>
      <Sources
        ids={[guides.find((g) => g.name === wave.p)!.source]}
        section={wave.ref}
      />
    </>
  )
}
const defaultInput: BurstInput = {
  address: '0x100C',
  bits: 64,
  size: 4,
  beats: 4,
  kind: 'WRAP',
  strobe: '',
}
export function Calculator() {
  const [v, set] = useState<BurstInput>(defaultInput)
  function update<K extends keyof BurstInput>(key: K, val: BurstInput[K]) {
    set((prev) => ({ ...prev, [key]: val }))
  }
  let rows: ReturnType<typeof calculate> = [],
    err = ''
  try {
    rows = calculate(v)
  } catch (e) {
    err = (e as Error).message
  }
  const h = (v: bigint) => '0x' + v.toString(16).toUpperCase()
  return (
    <>
      <Heading
        title="AXI4 Burst 计算器"
        sub="按地址、每拍大小与突发类型计算地址序列和字节选通。"
      />
      <div className="surface">
        <div className="wave-title">
          <h2>事务参数</h2>
          <button className="small-btn" onClick={() => set(defaultInput)}>
            <RotateCcw size={14} />
            重置
          </button>
        </div>
        <div className="form-grid">
          {[
            ['起始地址', 'address'],
            ['数据总线宽度（bit）', 'bits'],
            ['每拍字节数', 'size'],
            ['传输拍数（AxLEN + 1）', 'beats'],
            ['突发类型', 'kind'],
            ['首拍 WSTRB（空值为全选）', 'strobe'],
          ].map(([label, key]) => (
            <label className="field" key={key}>
              {label}
              {key === 'kind' || key === 'bits' || key === 'size' ? (
                <select
                  value={v[key]}
                  onChange={(e) =>
                    key === 'kind'
                      ? update(key, e.target.value)
                      : update(key, +e.target.value)
                  }
                >
                  {(key === 'bits'
                    ? [8, 16, 32, 64, 128, 256, 512, 1024]
                    : key === 'size'
                      ? [1, 2, 4, 8, 16, 32, 64, 128]
                      : ['FIXED', 'INCR', 'WRAP']
                  ).map((z) => (
                    <option key={z}>{z}</option>
                  ))}
                </select>
              ) : (
                <input
                  value={v[key as keyof BurstInput]}
                  placeholder={key === 'strobe' ? '自动计算' : ''}
                  type={key === 'beats' ? 'number' : 'text'}
                  onChange={(e) =>
                    key === 'beats'
                      ? update(key, +e.target.value)
                      : update(key as 'strobe' | 'address', e.target.value)
                  }
                />
              )}
            </label>
          ))}
        </div>
      </div>
      <section className="surface">
        <h2>逐拍计算结果</h2>
        {err ? (
          <p role="alert" className="error">
            {err}
          </p>
        ) : (
          <>
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    {[
                      'Beat',
                      '字节地址',
                      '允许 Lane',
                      '允许掩码',
                      '有效 WSTRB',
                      'LAST',
                    ].map((c) => (
                      <th key={c}>{c}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r, i) => (
                    <tr key={i}>
                      {[
                        i + 1,
                        h(r.addr),
                        r.lo + '–' + r.hi,
                        h(r.mask),
                        h(r.active),
                        r.last ? '1' : '0',
                      ].map((z, j) => (
                        <td key={j}>
                          <code>{z}</code>
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <h3>首拍有效字节</h3>
            <div className="lanes">
              {Array.from({ length: v.bits / 8 }, (_, i) => (
                <span
                  key={i}
                  className={rows[0].active & (1n << BigInt(i)) ? 'on' : ''}
                >
                  B{i}
                </span>
              ))}
            </div>
          </>
        )}
        <p className="hint">
          地址模型按已接受的拍编号。首拍可自定义选通，其余拍示例使用全部允许字节。LAST
          对应最后一个读或写数据拍。
        </p>
      </section>
      {!err && <BeatSimulator key={JSON.stringify(v)} rows={rows} />}
      <Sources
        ids={['axi']}
        section="A3.2 握手与 A3.4 Transaction structure，Burst address 与 Byte lanes"
      />
    </>
  )
}
