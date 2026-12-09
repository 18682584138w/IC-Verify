import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  ChevronRight,
  Clock3,
  Grip,
  Search,
  SlidersHorizontal,
} from 'lucide-react'
import { guides } from '../data/reference'
import { signals } from '../data/signals'
import { waves } from '../data/timing'
import { href, pIcons, toolItems, Topology } from '../ui'
export type Entry = { path: string; title: string; sub: string }
export function Home({
  search,
  recent,
}: {
  search: (q: string) => void
  recent: Entry[]
}) {
  return (
    <>
      <section className="hero">
        <img
          className="hero-art"
          src="./processor.svg"
          alt="带有 AMBA 标识的芯片与互联走线插画"
        />
        <div className="hero-copy">
          <span className="hero-kicker">
            <i /> PROTOCOL REFERENCE HUB
          </span>
          <h1>
            AMBA &amp; CHI <span>协议参考中心</span>
          </h1>
          <p>面向芯片设计与验证的协议知识库，探索架构、信号与传输时序。</p>
          <button className="hero-search" onClick={() => search('')}>
            <Search size={18} />
            <span>搜索协议、信号或技术术语...</span>
            <kbd>Ctrl K</kbd>
          </button>
          <div className="hot">
            <span>常用查询</span>
            {['AWVALID', 'PREADY', 'Snoop'].map((k) => (
              <button key={k} onClick={() => search(k)}>
                {k}
              </button>
            ))}
          </div>
        </div>
      </section>
      <div className="section-title">
        <h2>协议知识库</h2>
        <a href={href('compare')}>
          协议对比 <ArrowRight size={15} />
        </a>
      </div>
      <div className="protocol-grid">
        {guides.map((g) => {
          const Icon = pIcons[g.name]
          return (
            <a
              key={g.name}
              href={href('p/' + g.name + '/overview')}
              className={'protocol-card ' + g.name}
            >
              <div className="card-upper">
                <span className="protocol-icon">
                  <Icon size={24} strokeWidth={1.8} />
                </span>
                <ArrowUpRight size={17} />
              </div>
              <h3>{g.name}</h3>
              <div className="protocol-full">{g.full}</div>
              <p>{g.desc}</p>
              <div className="card-tags">
                {g.tags.map((t) => (
                  <span key={t}>{t}</span>
                ))}
              </div>
            </a>
          )
        })}
      </div>
      <div className="lower-grid">
        <section className="home-panel">
          <div className="panel-head">
            <h2>
              <span className="hhicon">
                <Grip size={17} />
              </span>
              协议体系关系图
            </h2>
            <a href={href('topology')}>
              查看详情 <ChevronRight size={14} />
            </a>
          </div>
          <div className="topobox">
            <Topology />
          </div>
          <div className="diagram-caption">
            <i />
            典型 SoC 互联示例 <span>·</span> 连线表示接口连接关系
          </div>
        </section>
        <section className="home-panel tools-panel">
          <div className="panel-head">
            <h2>
              <SlidersHorizontal size={17} />
              常用工具
            </h2>
          </div>
          {toolItems.map((t) => (
            <a className="tool-link" href={href(t.path)} key={t.path}>
              <span className={'tool-icon ' + t.c}>
                <t.icon size={19} />
              </span>
              <span>
                <strong>{t.name}</strong>
                <small>{t.desc}</small>
              </span>
              <ChevronRight size={15} />
            </a>
          ))}
        </section>
      </div>
      <div className="section-title">
        <h2>{recent.length ? '最近浏览' : '常用知识'}</h2>
        {recent.length > 0 && (
          <a href={href('history')}>
            全部记录 <ArrowRight size={15} />
          </a>
        )}
      </div>
      <div className="recent-home">
        {(recent.length
          ? recent
          : [
              {
                path: 'p/AXI4/handshake',
                title: 'VALID、READY 与反压',
                sub: 'AXI4',
              },
              { path: 'p/AHB/pipeline', title: '地址与数据流水线', sub: 'AHB' },
              {
                path: 'p/CHI/coherence',
                title: 'Snoop 与缓存一致性',
                sub: 'CHI',
              },
            ]
        )
          .slice(0, 3)
          .map((r) => (
            <a key={r.path} href={href(r.path)}>
              {recent.length ? <Clock3 size={18} /> : <BookOpen size={18} />}
              <span>
                <strong>{r.title}</strong>
                <small>{r.sub}</small>
              </span>
              <ChevronRight size={14} />
            </a>
          ))}
      </div>
      <footer>
        <span>Protocol Hub</span>
        <span>
          {signals.length} 项信号与字段 · {waves.length} 个时序示例
        </span>
      </footer>
    </>
  )
}
