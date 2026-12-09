import { Layers3, ArrowRight } from 'lucide-react'
import { guides, cases } from '../data/reference'
import { channelRows, cacheRows, interfaceFlows } from '../data/examples'
import { comparisons, pairs, pairExamples, variants } from '../data/comparison'
import { Timing } from './Tools'
import { waves } from '../data/timing'
import { signals } from '../data/signals'
import { Heading, href, Badge, go, Sources, TopicLink, Topology } from '../ui'
export function GuidePage({ p, id }: { p: string; id: string }) {
  const g = guides.find((g) => g.name === p),
    t = g?.topics.find((t) => t.id === id)
  if (!g || !t) return <Heading title="未找到章节" />
  const index = g.topics.indexOf(t)
  const relevant = signals
    .filter(
      (s) =>
        s.p === p &&
        t.sections.some(([, body]) =>
          new RegExp('\\b' + s.name + '\\b', 'i').test(body),
        ),
    )
    .slice(0, 10)
  const sourceIds = [
    g.source,
    ...(g.name === 'AHB' ? ['classic'] : []),
    ...(id === 'interfaces' ? ['stream', 'inter'] : []),
  ]
  const scenario = {
    APB: id === 'wait' ? 'wait' : 'write',
    AHB: id === 'burst' ? 'burst' : 'pipeline',
    AXI4:
      id === 'ordering' ? 'ids' : id === 'handshake' ? 'backpressure' : 'write',
    CHI: id === 'transactions' ? 'write' : 'snoop',
  }[g.name]
  return (
    <>
      <div className="doc-meta">
        <Badge p={g.name} />
        <span>{g.version}</span>
      </div>
      <Heading title={t.title} sub={g.full} />
      <div className="doc-grid">
        <article className="surface article">
          {t.sections.map(([h, body], i) => (
            <section id={'part' + i} key={h}>
              <h2>{h}</h2>
              <p>{body}</p>
            </section>
          ))}
          {p === 'AXI4' && id === 'overview' && (
            <section>
              <h2>五通道速览</h2>
              <div className="table-scroll">
                <table>
                  <thead>
                    <tr>
                      {['通道', '方向', '事务中的作用', '信号'].map((h) => (
                        <th key={h}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {channelRows.map(([c, n, d, role, ...names]) => (
                      <tr key={c}>
                        <th>
                          {c} · {n}
                        </th>
                        <td>{d}</td>
                        <td>{role}</td>
                        <td>
                          {names.map((k) => (
                            <a
                              className="sig-ref"
                              href={href('signal/' + k)}
                              key={k}
                            >
                              {k}
                            </a>
                          ))}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}
          {p === 'AXI4' && id === 'attributes' && (
            <section>
              <h2>常见 AxCACHE 编码</h2>
              <p>读写通道分别解释分配提示。以下选取表 A4-5 的常用首选编码。</p>
              <div className="table-scroll">
                <table>
                  <thead>
                    <tr>
                      {['ARCACHE', 'AWCACHE', '内存类型', '含义'].map((h) => (
                        <th key={h}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {cacheRows.map((row) => (
                      <tr key={row[2]}>
                        {row.map((v, i) => (
                          <td key={i}>{v}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}
          {relevant.length > 0 && (
            <section>
              <h3>相关信号与字段</h3>
              <div className="chiplinks">
                {relevant.map((r) => (
                  <a key={r.name} href={href('signal/' + r.name)}>
                    {r.name}
                  </a>
                ))}
              </div>
            </section>
          )}
          {[
            'phases',
            'wait',
            'pipeline',
            'burst',
            'handshake',
            'ordering',
            'coherence',
            'transactions',
            'channels',
          ].includes(id) && <Timing p={p} id={scenario} embedded />}
          <div className="lesson-links">
            <TopicLink
              title={
                '时序图解 · ' +
                waves.find((w) => w.id === scenario && w.p === p)?.title
              }
              path={'timing/' + p + '/' + scenario}
            />
            <TopicLink
              title={
                p +
                ' 接口信号 · ' +
                signals.filter((r) => r.p === p).length +
                ' 项'
              }
              path={'signals/' + p}
            />
            {p === 'AXI4' && (
              <TopicLink
                title="交互计算 · Burst 地址与有效字节"
                path="calculator"
              />
            )}
          </div>
          <Sources ids={sourceIds} section={t.ref} />
          <div className="doc-pager">
            {index > 0 && (
              <a href={href('p/' + p + '/' + g.topics[index - 1].id)}>
                ← 上一章
              </a>
            )}
            {index + 1 < g.topics.length && (
              <a href={href('p/' + p + '/' + g.topics[index + 1].id)}>
                下一章 · {g.topics[index + 1].title} →
              </a>
            )}
          </div>
        </article>
        <aside className="toc">
          <h4>本页目录</h4>
          {t.sections.map(([h], i) => (
            <button
              key={h}
              onClick={() =>
                document
                  .getElementById('part' + i)
                  ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
              }
            >
              {h}
            </button>
          ))}
          <h4>协议章节</h4>
          {g.topics.map((x) => (
            <a
              key={x.id}
              className={t.id === x.id ? 'active' : ''}
              href={href('p/' + p + '/' + x.id)}
            >
              {x.title}
            </a>
          ))}
        </aside>
      </div>
    </>
  )
}
export function Compare({ pair }: { pair?: string }) {
  const ix = pairs.findIndex((x) => x.join('-vs-') === pair),
    cols = ix >= 0 ? pairs[ix] : variants.slice(0, 4)
  return (
    <>
      <Heading
        title={ix >= 0 ? cols.join(' vs ') : '协议对比'}
        sub="按协议版本对照接口语义、事务模型与适用场景。"
      />
      <div className="surface">
        <label className="field">
          对比范围
          <select
            value={ix >= 0 ? pair : ''}
            onChange={(e) =>
              go('compare' + (e.target.value ? '/' + e.target.value : ''))
            }
          >
            <option value="">四种协议横向比较</option>
            {pairs.map((p) => (
              <option key={p.join()} value={p.join('-vs-')}>
                {p.join(' vs ')}
              </option>
            ))}
          </select>
        </label>
        <div className="table-scroll">
          <table className="comparison">
            <thead>
              <tr>
                <th>比较维度</th>
                {cols.map((c) => (
                  <th key={c}>
                    <Badge p={c} />
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {comparisons.map((r) => (
                <tr key={r[0]}>
                  <th>{r[0]}</th>
                  {cols.map((c) => (
                    <td key={c}>{r[1 + variants.indexOf(c)]}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      {ix >= 0 ? (
        <div className="surface">
          <h2>在系统中如何使用</h2>
          <p>{pairExamples[ix]}</p>
          <div className="flow-cards">
            {cols.map((c) => (
              <div key={c}>
                <Badge p={c} />
                <p>{comparisons[1][variants.indexOf(c) + 1]}</p>
                <div className="interface-flow">
                  {interfaceFlows[c].map(([l, arrow, r]) => (
                    <div key={l}>
                      <code>{l}</code>
                      <span>{arrow}</span>
                      <code>{r}</code>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <section className="surface">
          <h2>重点对比</h2>
          {pairs.map((p) => (
            <TopicLink
              key={p.join()}
              path={'compare/' + p.join('-vs-')}
              title={p.join(' vs ')}
            />
          ))}
        </section>
      )}
      <Sources
        ids={cols.map((c) =>
          c === 'AXI4-Stream'
            ? 'stream'
            : c.startsWith('AXI')
              ? 'axi'
              : c.toLowerCase(),
        )}
      />
    </>
  )
}
export function Cases({ id }: { id?: string }) {
  const item = cases.find((c) => c[0] === id)
  if (item)
    return (
      <>
        <Heading title={item[1]} sub={item[2] + ' · ' + item[3]} />
        <article className="surface article">
          <section>
            <h2>功能与架构</h2>
            <p>{item[4]}</p>
          </section>
          <section>
            <h2>协议观察点</h2>
            <p>{item[5]}</p>
          </section>
          <div className="chiplinks">
            {guides
              .filter((g) => item[3].includes(g.name))
              .map((g) => (
                <a key={g.name} href={href('p/' + g.name + '/overview')}>
                  {g.name} 协议章节
                </a>
              ))}
          </div>
        </article>
        <Sources ids={[item[0]]} />
      </>
    )
  return (
    <>
      <Heading
        title="公开 IP 案例"
        sub="从公开产品手册与开源实现，了解协议在 SoC 中的使用方式。"
      />
      <div className="case-grid">
        {cases.map(([k, n, org, proto, desc]) => (
          <a className="surface case-card" key={k} href={href('cases/' + k)}>
            <div className="case-org">
              <Layers3 size={18} />
              {org}
            </div>
            <h2>{n}</h2>
            <p>{desc}</p>
            <span className="case-bottom">
              {proto}
              <ArrowRight size={15} />
            </span>
          </a>
        ))}
      </div>
    </>
  )
}
export function References() {
  return (
    <>
      <Heading
        title="参考资料"
        sub="通过文档编号、版本和章节定位规范原文。协议条目与具体 IP 实现分别引用。"
      />
      <Sources ids={['apb', 'ahb', 'classic', 'axi', 'chi', 'stream']} />
      <div className="section-title">
        <h2>公开 IP 文档</h2>
      </div>
      <Sources ids={cases.map((c) => c[0])} />
    </>
  )
}
export function Architecture() {
  return (
    <>
      <Heading
        title="协议体系关系图"
        sub="查看各接口在一个典型 SoC 中承担的角色。"
      />
      <div className="surface">
        <div className="topobox">
          <Topology />
        </div>
        <p>
          CPU 集群可以通过 CHI 参与缓存一致性，DMA 通过 AXI4 发起内存访问，MCU
          侧使用 AHB 流水接口。互联把面向外设的访问转交 APB
          桥；内存侧协议由内存控制器接口配置决定。
        </p>
        <p>
          图中连线表示一种集成方式。设备类别、带宽与一致性需求决定接口选择，四种协议可以并存。
        </p>
        {guides.map((g) => (
          <TopicLink
            key={g.name}
            title={g.name + ' · ' + g.full}
            sub={g.desc}
            path={'p/' + g.name + '/overview'}
          />
        ))}
      </div>
      <Sources ids={['nic', 'cmn']} />
    </>
  )
}
