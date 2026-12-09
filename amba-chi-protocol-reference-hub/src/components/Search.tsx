import { useEffect, useRef, useState } from 'react'
import { Search as SearchIcon } from 'lucide-react'
import { guides, glossary, cases } from '../data/reference'
import { signals } from '../data/signals'
import { waves } from '../data/timing'
import { go, toolItems } from '../ui'
const index = [
  ...signals.map((r) => ({
    title: r.name,
    sub: r.meaning,
    tag: r.p + ' · 信号',
    path: 'signal/' + r.name,
    extra: r.channel + ' ' + r.p,
  })),
  ...guides.flatMap((g) =>
    g.topics.map((t) => ({
      title: t.title,
      sub: t.sections[0][1],
      tag: g.name + ' · 章节',
      path: 'p/' + g.name + '/' + t.id,
      extra: g.name + ' ' + g.full + ' ' + t.sections.flat().join(' '),
    })),
  ),
  ...glossary.map(([en, cn, sub, path]) => ({
    title: en + ' · ' + cn,
    sub,
    tag: '术语',
    path,
    extra: cn,
  })),
  ...waves.map((w) => ({
    title: w.title,
    sub: w.desc,
    tag: w.p + ' · 时序',
    path: 'timing/' + w.p + '/' + w.id,
    extra: w.p,
  })),
  ...cases.map((c) => ({
    title: c[1],
    sub: c[4],
    tag: '公开 IP',
    path: 'cases/' + c[0],
    extra: c[3],
  })),
  ...toolItems.map((t) => ({
    title: t.name,
    sub: t.desc,
    tag: '工具',
    path: t.path,
    extra: '',
  })),
]
export function searchIndex(query: string) {
  const q = query.trim().toLowerCase()
  if (!q)
    return index
      .filter((r) =>
        [
          'signal/AWVALID',
          'signal/PREADY',
          'p/AXI4/burst',
          'timing/AHB/pipeline',
          'p/CHI/credits',
        ].includes(r.path),
      )
      .slice(0, 5)
  return index
    .map((r) => {
      const n = r.title.toLowerCase()
      return {
        r,
        score:
          r.path.toLowerCase() === 'p/' + q + '/overview'
            ? 12
            : n === q
              ? 10
              : n.startsWith(q)
                ? 8
                : n.includes(q)
                  ? 6
                  : r.tag.toLowerCase().includes(q)
                    ? 4
                    : (r.sub + ' ' + r.extra).toLowerCase().includes(q)
                      ? 1
                      : 0,
      }
    })
    .filter((z) => z.score)
    .sort((a, b) => b.score - a.score)
    .map((z) => z.r)
}
export function SearchBox({
  initial,
  close,
}: {
  initial: string
  close: () => void
}) {
  const [q, setQ] = useState(initial),
    [pos, setPos] = useState(0),
    input = useRef<HTMLInputElement>(null)
  const results = searchIndex(q),
    items = results
  useEffect(() => {
    const previous = document.activeElement as HTMLElement
    input.current?.focus()
    return () => previous?.focus()
  }, [])
  useEffect(() => {
    document
      .querySelector('.search-result.focus')
      ?.scrollIntoView({ block: 'nearest' })
  }, [pos])
  const pick = (path: string) => {
    go(path)
    close()
  }
  return (
    <div
      className="veil"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) close()
      }}
    >
      <section
        className="search-dialog"
        role="dialog"
        aria-modal="true"
        aria-label="全局搜索"
        onKeyDown={(e) => {
          if (e.key === 'Escape') close()
          if (e.key === 'ArrowDown') {
            e.preventDefault()
            setPos((p) => Math.min(items.length - 1, p + 1))
          }
          if (e.key === 'ArrowUp') {
            e.preventDefault()
            setPos((p) => Math.max(0, p - 1))
          }
          if (e.key === 'Enter' && e.target === input.current && items[pos])
            pick(items[pos].path)
          if (e.key === 'Tab') {
            const a = Array.from(
              e.currentTarget.querySelectorAll<HTMLElement>('input,button'),
            )
            if (!e.shiftKey && document.activeElement === a.at(-1)) {
              e.preventDefault()
              input.current?.focus()
            } else if (e.shiftKey && document.activeElement === a[0]) {
              e.preventDefault()
              a.at(-1)?.focus()
            }
          }
        }}
      >
        <div className="search-field">
          <SearchIcon size={21} />
          <input
            ref={input}
            placeholder="搜索协议、信号或技术术语..."
            value={q}
            onChange={(e) => {
              setQ(e.target.value)
              setPos(0)
            }}
          />
          <button onClick={close} aria-label="关闭搜索">
            <kbd>ESC</kbd>
          </button>
        </div>
        <small className="result-count">
          {q ? '找到 ' + results.length + ' 项结果' : '常用查询'}
        </small>
        <div className="results">
          {items.map((r, i) => (
            <button
              key={r.path + r.title}
              className={'search-result ' + (i === pos ? 'focus' : '')}
              onClick={() => pick(r.path)}
            >
              <div>
                <strong>{r.title}</strong>
                <span>{r.tag}</span>
              </div>
              <small>{r.sub}</small>
            </button>
          ))}
          {!items.length && (
            <p className="empty">
              没有匹配结果，可尝试信号名、协议缩写或中文术语。
            </p>
          )}
        </div>
        <div className="search-foot">
          <span>↑ ↓ 选择结果</span>
          <span>↵ 打开页面</span>
        </div>
      </section>
    </div>
  )
}
