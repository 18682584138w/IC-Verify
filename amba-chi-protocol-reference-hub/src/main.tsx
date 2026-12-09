import { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import {
  Activity,
  BookMarked,
  BookOpen,
  Bookmark,
  Braces,
  ChevronDown,
  ChevronRight,
  Clock3,
  FileText,
  FolderOpen,
  GitCompareArrows,
  LayoutGrid,
  Moon,
  PanelLeft,
  Search,
  SquareActivity,
  Sun,
  X,
} from 'lucide-react'
import { Home, type Entry } from './components/Home'
import { SearchBox } from './components/Search'
import {
  Signals,
  SignalPage,
  Glossary,
  Timing,
  Calculator,
} from './components/Tools'
import {
  GuidePage,
  Compare,
  Cases,
  References,
  Architecture,
} from './components/Library'
import { guides, cases } from './data/reference'
import { waves } from './data/timing'
import { signals } from './data/signals'
import { href, getLocal, putLocal, Heading, TopicLink } from './ui'
import './style.css'
const navigation = [
  { s: 'signals', n: '信号速查', I: Activity },
  { s: 'timing', n: '时序图解', I: SquareActivity },
  { s: 'compare', n: '协议对比', I: GitCompareArrows },
  { s: 'calculator', n: 'Burst 计算器', I: Braces },
  { s: 'glossary', n: '术语词典', I: BookOpen },
]
const resources = [
  { s: 'cases', n: '公开 IP 案例', I: FolderOpen },
  { s: 'references', n: '参考资料', I: FileText },
]
const personal = [
  { s: 'favorites', n: '我的收藏', I: Bookmark },
  { s: 'history', n: '最近浏览', I: Clock3 },
]
const readPath = () => location.hash.replace(/^#\/?/, '').replace(/\/$/, '')
function App() {
  const [path, setPath] = useState(readPath),
    [theme, setTheme] = useState(() => getLocal('theme', 'light')),
    [query, setQuery] = useState<string | null>(null),
    [mobile, setMobile] = useState(false),
    [compact, setCompact] = useState(false),
    [expanded, setExpanded] = useState(''),
    [favorites, setFav] = useState<Entry[]>(() => getLocal('favorites', [])),
    [recent, setRecent] = useState<Entry[]>(() => getLocal('recent', []))
  const [page, a, b] = path.split('/'),
    guide = guides.find((g) => g.name === a)
  const baseName = [...navigation, ...resources, ...personal].find(
    (i) => i.s === page,
  )?.n
  const title =
    page === 'p'
      ? guide?.topics.find((t) => t.id === b)?.title
      : page === 'signal'
        ? a
        : page === 'topology'
          ? '协议体系关系图'
          : page === 'compare' && a
            ? a.replace('-vs-', ' vs ')
            : page === 'cases' && a
              ? cases.find((c) => c[0] === a)?.[1]
              : page === 'timing' && b
                ? waves.find((w) => w.p === a && w.id === b)?.title
                : baseName || '知识总览'
  const sub =
    page === 'p'
      ? a
      : page === 'signal'
        ? signals.find((s) => s.name === a)?.p + ' · 信号'
        : baseName || '工作台'
  useEffect(() => {
    const route = () => {
      setPath(readPath())
      setMobile(false)
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', route)
    const keys = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setQuery((q) => (q === null ? '' : null))
      }
      if (e.key === 'Escape') setMobile(false)
    }
    window.addEventListener('keydown', keys)
    return () => {
      window.removeEventListener('hashchange', route)
      window.removeEventListener('keydown', keys)
    }
  }, [])
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    putLocal('theme', theme)
  }, [theme])
  useEffect(() => {
    document.title = (title || '页面') + ' · Protocol Hub'
    if (page === 'p') setExpanded(a)
    if (path && title && page !== 'favorites' && page !== 'history') {
      setRecent((prev) => {
        const list = [
          { path, title, sub },
          ...prev.filter((r) => r.path !== path),
        ].slice(0, 60)
        putLocal('recent', list)
        return list
      })
    }
  }, [path])
  const saved = favorites.some((r) => r.path === path)
  const toggleSave = () => {
    const list = saved
      ? favorites.filter((r) => r.path !== path)
      : [{ path, title: title || path, sub }, ...favorites]
    setFav(list)
    putLocal('favorites', list)
  }
  function link(i: (typeof navigation)[number]) {
    return (
      <a
        key={i.s}
        className={
          'nav-item ' +
          (page === i.s || (page === 'signal' && i.s === 'signals')
            ? 'active'
            : '')
        }
        title={i.n}
        href={href(i.s)}
      >
        <i.I size={17} />
        <span>{i.n}</span>
      </a>
    )
  }
  let body
  if (!page) body = <Home search={setQuery} recent={recent} />
  else if (page === 'p') body = <GuidePage p={a} id={b || 'overview'} />
  else if (page === 'signal') body = <SignalPage name={a} />
  else if (page === 'signals') body = <Signals key={path} initial={a} />
  else if (page === 'timing') body = <Timing p={a} id={b} />
  else if (page === 'calculator') body = <Calculator />
  else if (page === 'compare') body = <Compare pair={a} />
  else if (page === 'glossary') body = <Glossary />
  else if (page === 'cases') body = <Cases id={a} />
  else if (page === 'references') body = <References />
  else if (page === 'topology') body = <Architecture />
  else if (page === 'favorites' || page === 'history') {
    const list = page === 'favorites' ? favorites : recent
    body = (
      <>
        <Heading
          title={title!}
          sub={
            page === 'favorites'
              ? '保存在此浏览器中的常用页面与信号。'
              : '按最近访问时间排列，记录保存在此浏览器中。'
          }
        />
        <div className="surface">
          {list.length ? (
            list.map((r) => (
              <div className="saved-row" key={r.path}>
                <TopicLink path={r.path} title={r.title} sub={r.sub} />
                {page === 'favorites' && (
                  <button
                    className="icon-btn"
                    aria-label={'移除收藏 ' + r.title}
                    onClick={() => {
                      const next = favorites.filter((e) => e.path !== r.path)
                      setFav(next)
                      putLocal('favorites', next)
                    }}
                  >
                    <X size={16} />
                  </button>
                )}
              </div>
            ))
          ) : (
            <div className="empty">
              <Bookmark size={28} />
              <h3>{page === 'favorites' ? '还没有收藏' : '还没有浏览记录'}</h3>
              <p>
                {page === 'favorites'
                  ? '打开协议章节或信号页，点击顶部的收藏按钮即可保存。'
                  : '访问知识章节后，可在这里继续阅读。'}
              </p>
              <a href={href('p/APB/overview')}>浏览 APB 基础架构 →</a>
            </div>
          )}
        </div>
      </>
    )
  } else
    body = (
      <>
        <Heading title="页面未找到" />
        <a href={href('')}>返回知识总览</a>
      </>
    )
  return (
    <div
      className={
        'app ' + (compact ? 'compact ' : '') + (mobile ? 'drawer' : '')
      }
    >
      {mobile && (
        <button
          aria-label="关闭菜单"
          className="nav-mask"
          onClick={() => setMobile(false)}
        />
      )}
      <aside className="sidebar">
        <a className="brand" href={href('')}>
          <img src="./favicon.svg" alt="" />
          <span>
            <strong>Protocol Hub</strong>
            <small>AMBA &amp; CHI</small>
          </span>
        </a>
        <nav>
          <a
            title="知识总览"
            href={href('')}
            className={'nav-item nav-home ' + (!page ? 'active' : '')}
          >
            <LayoutGrid size={17} />
            <span>知识总览</span>
          </a>
          <div className="nav-label">协议知识库</div>
          {guides.map((g) => (
            <div key={g.name}>
              <div
                className={
                  'nav-protocol ' + (page === 'p' && a === g.name ? 'sel' : '')
                }
              >
                <a href={href('p/' + g.name + '/overview')} title={g.name}>
                  <i className={'p-dot ' + g.name} />
                  <span>{g.name}</span>
                </a>
                <button
                  aria-label={'展开 ' + g.name + ' 章节'}
                  aria-expanded={expanded === g.name}
                  onClick={() => setExpanded(expanded === g.name ? '' : g.name)}
                >
                  {expanded === g.name ? (
                    <ChevronDown size={14} />
                  ) : (
                    <ChevronRight size={14} />
                  )}
                </button>
              </div>
              {expanded === g.name && (
                <div className="nav-sub">
                  {g.topics.map((t) => (
                    <a
                      className={
                        page === 'p' && a === g.name && b === t.id
                          ? 'active'
                          : ''
                      }
                      href={href('p/' + g.name + '/' + t.id)}
                      key={t.id}
                    >
                      {t.title}
                    </a>
                  ))}
                </div>
              )}
            </div>
          ))}
          <div className="nav-label">查询工具</div>
          {navigation.map(link)}
          <div className="nav-label">学习资源</div>
          {resources.map(link)}
          <div className="nav-label">个人空间</div>
          {personal.map(link)}
        </nav>
        <a className="side-bottom" href={href('references')}>
          <span className="source-icon">
            <BookMarked size={17} />
          </span>
          <span>
            公开规范文档<small>Arm Documentation</small>
          </span>
          <ChevronRight size={14} />
        </a>
      </aside>
      <div className="workspace">
        <header className="topbar">
          <button
            className="sidebar-toggle icon-btn"
            aria-label="切换侧栏"
            onClick={() =>
              window.innerWidth <= 760
                ? setMobile(!mobile)
                : setCompact(!compact)
            }
          >
            <PanelLeft size={17} />
          </button>
          <div className="bread">
            <a href={href('')}>工作台</a>
            <ChevronRight size={13} />
            {page === 'p' && (
              <>
                <a href={href('p/' + a + '/overview')}>{a}</a>
                <ChevronRight size={13} />
              </>
            )}
            <b>{title}</b>
          </div>
          <div className="header-actions">
            {page && (
              <button
                className="icon-btn"
                title="搜索 (Ctrl K)"
                aria-label="全局搜索"
                onClick={() => setQuery('')}
              >
                <Search size={17} />
              </button>
            )}
            {page && page !== 'favorites' && page !== 'history' ? (
              <button
                className={'save-btn ' + (saved ? 'is-saved' : '')}
                onClick={toggleSave}
              >
                <Bookmark size={16} fill={saved ? 'currentColor' : 'none'} />
                <span>{saved ? '已收藏' : '收藏页面'}</span>
              </button>
            ) : (
              <a className="save-btn" href={href('favorites')}>
                <Bookmark size={16} />
                <span>我的收藏</span>
              </a>
            )}
            <span className="separator" />
            <button
              className="icon-btn theme-btn"
              title="切换明暗主题"
              aria-label="切换明暗主题"
              onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
            >
              {theme === 'light' ? <Sun size={18} /> : <Moon size={18} />}
            </button>
          </div>
        </header>
        <main key={page || 'home'}>{body}</main>
      </div>
      {query !== null && (
        <SearchBox initial={query} close={() => setQuery(null)} />
      )}
    </div>
  )
}
createRoot(document.getElementById('root')!).render(<App />)
