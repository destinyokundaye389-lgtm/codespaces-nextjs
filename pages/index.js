import { useMemo, useState } from 'react'
import tools from '../data/tools.json'
import styles from '../styles/home.module.css'

const categoryIcons = { 'Maps, Geolocation and Transport': '⌖', 'Social Media': '◎', 'Domain/IP/Links': '⌁', 'Image Search': '▧', 'Image Analyze': '◉', Cryptocurrencies: '₿', Code: '</>', 'Search engines': '⌕', Archives: '▤', Emails: '@', Nicknames: '⌁' }

function Home() {
  const [query, setQuery] = useState('')
  const [activeCategory, setActiveCategory] = useState('All tools')
  const [favorites, setFavorites] = useState([])
  const categories = useMemo(() => {
    const counts = new Map()
    tools.forEach((tool) => counts.set(tool.category, (counts.get(tool.category) || 0) + 1))
    return [...counts.entries()].sort((a, b) => b[1] - a[1])
  }, [])
  const filteredTools = useMemo(() => {
    const needle = query.trim().toLowerCase()
    return tools.filter((tool) => {
      const matchesCategory = activeCategory === 'All tools' || tool.category === activeCategory
      const matchesQuery = !needle || [tool.name, tool.description, tool.category, tool.subcategory].join(' ').toLowerCase().includes(needle)
      return matchesCategory && matchesQuery
    })
  }, [activeCategory, query])
  const toggleFavorite = (id) => setFavorites((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id])

  return <main className={styles.shell}>
    <aside className={styles.sidebar}>
      <div className={styles.brand}><span className={styles.brandMark}>⌁</span><span>FIELD<span className={styles.brandAccent}>/</span>OPS</span></div>
      <p className={styles.eyebrow}>OSINT COMMAND CENTER</p>
      <nav className={styles.nav} aria-label="Tool categories">
        <button className={`${styles.navItem} ${activeCategory === 'All tools' ? styles.active : ''}`} onClick={() => setActiveCategory('All tools')}><span>✦</span> All tools <b>{tools.length}</b></button>
        <div className={styles.navLabel}>Collections</div>
        {categories.slice(0, 12).map(([category, count]) => <button key={category} className={`${styles.navItem} ${activeCategory === category ? styles.active : ''}`} onClick={() => setActiveCategory(category)}><span>{categoryIcons[category] || '·'}</span><em>{category}</em><b>{count}</b></button>)}
      </nav>
      <div className={styles.sidebarFooter}><span className={styles.statusDot} /> Data index online<div>Curated from Cyber Detective’s collection</div></div>
    </aside>
    <section className={styles.content}>
      <header className={styles.header}><div><p className={styles.kicker}>OPEN SOURCE INTELLIGENCE / DIRECTORY</p><h1>Find the signal.</h1><p className={styles.subtitle}>A field-ready index of tools for research, verification, and discovery.</p></div><div className={styles.headerMeta}><span className={styles.live}><i /> LIVE INDEX</span><span>v1.0 · {tools.length.toLocaleString()} sources</span></div></header>
      <div className={styles.searchRow}><label className={styles.search}><span>⌕</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search tools, categories, or capabilities..." aria-label="Search tools" /><kbd>⌘ K</kbd></label><button className={styles.filterButton} onClick={() => { setQuery(''); setActiveCategory('All tools') }}>↺ Reset</button></div>
      <div className={styles.resultBar}><span>{filteredTools.length.toLocaleString()} <strong>results</strong></span><span className={styles.currentFilter}>{activeCategory} {query && `· “${query}”`}</span></div>
      <div className={styles.grid}>{filteredTools.slice(0, 120).map((tool) => <article className={styles.card} key={tool.id}><div className={styles.cardTop}><span className={styles.cardCategory}>{tool.category}</span><button className={`${styles.star} ${favorites.includes(tool.id) ? styles.starred : ''}`} onClick={() => toggleFavorite(tool.id)} aria-label="Favorite tool">★</button></div><h2>{tool.name}</h2><p>{tool.description}</p><div className={styles.cardBottom}><span className={styles.domain}>{new URL(tool.url).hostname.replace(/^www\./, '')}</span><a href={tool.url} target="_blank" rel="noreferrer">Open tool <span>↗</span></a></div></article>)}</div>
      {filteredTools.length > 120 && <p className={styles.limitNote}>Showing the first 120 matches. Refine your search to narrow the field.</p>}
      {!filteredTools.length && <div className={styles.empty}><span>⌁</span><h2>No signal found</h2><p>Try a different keyword or reset the active category.</p></div>}
    </section>
  </main>
}

export default Home
