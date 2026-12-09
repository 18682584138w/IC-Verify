import { useState } from 'react'
import { ChevronRight, RotateCcw } from 'lucide-react'
import { calculate } from '../data/burst'
type Cycle = {
  number: number
  beat: number
  valid: boolean
  ready: boolean
  addr: string
  last: boolean
  strobe: string
}
export function BeatSimulator({
  rows,
}: {
  rows: ReturnType<typeof calculate>
}) {
  const [valid, setValid] = useState(true),
    [ready, setReady] = useState(true),
    [log, setLog] = useState<Cycle[]>([])
  const next = log.filter((c) => c.valid && c.ready).length,
    done = next >= rows.length,
    waiting = log.at(-1)?.valid && !log.at(-1)?.ready
  function tick() {
    if (done) return
    const row = rows[next]
    setLog([
      ...log,
      {
        number: log.length + 1,
        beat: next + 1,
        valid,
        ready,
        addr: '0x' + row.addr.toString(16).toUpperCase(),
        strobe: '0x' + row.active.toString(16).toUpperCase(),
        last: row.last,
      },
    ])
  }
  return (
    <section className="surface simulator">
      <div className="wave-title">
        <h2>写数据通道模拟</h2>
        <button
          className="small-btn"
          onClick={() => {
            setLog([])
            setValid(true)
            setReady(true)
          }}
        >
          <RotateCcw size={14} />
          重新开始
        </button>
      </div>
      <p className="hint">
        假设地址已经接受，单次突发的写数据按顺序送出。设置握手信号，再推进一个
        ACLK 上升沿。
      </p>
      <div className="sim-control">
        <label>
          <input
            type="checkbox"
            checked={valid}
            disabled={!!waiting || done}
            onChange={(e) => setValid(e.target.checked)}
          />
          WVALID
        </label>
        <label>
          <input
            type="checkbox"
            checked={ready}
            disabled={done}
            onChange={(e) => setReady(e.target.checked)}
          />
          WREADY
        </label>
        <button disabled={done} onClick={tick}>
          推进一周期 <ChevronRight size={14} />
        </button>
      </div>
      <p className="hint" aria-live="polite">
        {done
          ? '全部数据拍已握手，完整事务还需 B 通道响应。'
          : waiting
            ? '正在等待接收，WVALID 与当前载荷保持至握手。'
            : '下一数据拍 ' + (next + 1) + ' / ' + rows.length}
      </p>
      {log.length > 0 && (
        <div className="table-scroll sim-log">
          <table>
            <thead>
              <tr>
                {[
                  '周期',
                  'Beat',
                  '地址',
                  'WVALID',
                  'WREADY',
                  'WSTRB',
                  'WLAST',
                  '采样结果',
                ].map((k) => (
                  <th key={k}>{k}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {log.map((c) => (
                <tr key={c.number}>
                  {[
                    c.number,
                    c.valid ? c.beat : '—',
                    c.valid ? c.addr : '—',
                    +c.valid,
                    +c.ready,
                    c.valid ? c.strobe : '—',
                    c.valid ? +c.last : '—',
                    c.valid && c.ready ? '握手' : c.valid ? '等待' : '空闲',
                  ].map((v, i) => (
                    <td key={i}>{v}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
