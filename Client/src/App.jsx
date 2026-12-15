import { useMemo, useState } from 'react'
import './App.css'

const titles = [
  { id: 1, name: 'The Last Kingdom', year: '2024', rating: 'U/A 16+', duration: '2h 14m', genre: 'Drama', image: 'https://images.unsplash.com/photo-1500534623283-312aade485b7?auto=format&fit=crop&w=900&q=85' },
  { id: 2, name: 'Shadow Protocol', year: '2024', rating: 'A', duration: '1h 48m', genre: 'Action', image: 'https://images.unsplash.com/photo-1485846234645-a62644f84728?auto=format&fit=crop&w=900&q=85' },
  { id: 3, name: 'Evergreen', year: '2023', rating: 'U/A 13+', duration: '1h 57m', genre: 'Drama', image: 'https://images.unsplash.com/photo-1497752531616-c3afd9760a11?auto=format&fit=crop&w=900&q=85' },
  { id: 4, name: 'Afterlight', year: '2024', rating: 'U/A 16+', duration: '2h 06m', genre: 'Thriller', image: 'https://images.unsplash.com/photo-1519608487953-e999c86e7451?auto=format&fit=crop&w=900&q=85' },
  { id: 5, name: 'Electric City', year: '2022', rating: 'U/A 13+', duration: '1h 42m', genre: 'Sci-Fi', image: 'https://images.unsplash.com/photo-1485846234645-a62644f84728?auto=format&fit=crop&w=900&q=85&sat=-50' },
  { id: 6, name: 'Northbound', year: '2023', rating: 'U', duration: '1h 51m', genre: 'Adventure', image: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=900&q=85' },
  { id: 7, name: 'Velvet Hour', year: '2024', rating: 'A', duration: '1h 39m', genre: 'Romance', image: 'https://images.unsplash.com/photo-1518131672697-613becd4fab5?auto=format&fit=crop&w=900&q=85' },
  { id: 8, name: 'The Long Way Home', year: '2021', rating: 'U/A 13+', duration: '2h 10m', genre: 'Drama', image: 'https://images.unsplash.com/photo-1472214103451-9374bd1c798e?auto=format&fit=crop&w=900&q=85' },
  { id: 9, name: 'Deep Signal', year: '2024', rating: 'U/A 16+', duration: '1h 46m', genre: 'Sci-Fi', image: 'https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?auto=format&fit=crop&w=900&q=85' },
  { id: 10, name: 'Golden Season', year: '2023', rating: 'U', duration: '1h 34m', genre: 'Comedy', image: 'https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=900&q=85' },
]

const Arrow = () => <span aria-hidden="true">›</span>

function App() {
  const [activeNav, setActiveNav] = useState('Home')
  const [query, setQuery] = useState('')
  const [myList, setMyList] = useState([])
  const [selected, setSelected] = useState(null)
  const [playing, setPlaying] = useState(false)
  const [notice, setNotice] = useState('')
  const [profileOpen, setProfileOpen] = useState(false)
  const shownTitles = useMemo(() => titles.filter((title) => title.name.toLowerCase().includes(query.toLowerCase())), [query])
  const addToList = (title) => {
    const included = myList.includes(title.id)
    setMyList((current) => included ? current.filter((id) => id !== title.id) : [...current, title.id])
    setNotice(included ? `${title.name} removed from My List` : `${title.name} added to My List`)
    setTimeout(() => setNotice(''), 2600)
  }
  const selectTitle = (title) => { setSelected(title); setPlaying(false) }
  const rows = [['Popular on StreamFlix', shownTitles.slice(0, 6)], ['Trending Now', shownTitles.slice(4, 10)], ['Because you watched drama', shownTitles.slice(2, 8)]]
  return <main className="app-shell">
    <header className="topbar">
      <button className="brand" onClick={() => setActiveNav('Home')} aria-label="StreamFlix home"><i>STREAM</i>FLIX</button>
      <nav>{['Home', 'TV Shows', 'Movies', 'New & Popular', 'My List'].map((item) => <button key={item} className={activeNav === item ? 'active' : ''} onClick={() => { setActiveNav(item); if (item === 'My List') setQuery('') }}>{item}</button>)}</nav>
      <div className="header-actions"><label className="search"><span>⌕</span><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Titles, people, genres" /></label><button className="icon-btn" onClick={() => setNotice('No new notifications')} aria-label="Notifications">♢</button><button className="avatar" onClick={() => setProfileOpen(!profileOpen)} aria-label="Open profile menu">A</button>{profileOpen && <div className="profile-menu"><b>Ashwin</b><button onClick={() => setNotice('Profile settings opened')}>Manage profiles</button><button onClick={() => setNotice('Signed out demo')}>Sign out</button></div>}</div>
    </header>
    <section className="hero" style={{ backgroundImage: `linear-gradient(90deg, #08090d 4%, rgba(8,9,13,.58) 42%, rgba(8,9,13,.12) 77%, #08090d 100%), linear-gradient(0deg, #08090d 0%, transparent 44%), url(${titles[0].image})` }}><div className="hero-content"><p className="series-tag">S T R E A M F L I X &nbsp; P R E S E N T S</p><h1>THE LAST<br /><em>KINGDOM</em></h1><p className="hero-copy">A fallen warrior. A divided nation. One chance to change the course of history.</p><div className="hero-buttons"><button className="play" onClick={() => { setSelected(titles[0]); setPlaying(true) }}>▶ <span>Play</span></button><button className="more" onClick={() => selectTitle(titles[0])}>ⓘ <span>More Info</span></button></div></div><button className="sound" onClick={() => setNotice('Sound toggled')}>⌁</button><span className="age">U/A 16+</span></section>
    <section className="content">{activeNav === 'My List' ? <><div className="page-intro"><h2>My List</h2><p>{myList.length ? 'Your saved titles' : 'Your list is waiting for its first favourite.'}</p></div><MovieRow titles={titles.filter((x) => myList.includes(x.id))} onSelect={selectTitle} onList={addToList} myList={myList} empty /></> : rows.map(([label, rowTitles]) => <MovieRow key={label} label={label} titles={rowTitles} onSelect={selectTitle} onList={addToList} myList={myList} />)}</section>
    {notice && <div className="toast">✓ {notice}</div>}
    {selected && <div className="modal-backdrop" onClick={() => setSelected(null)}><article className="detail-modal" onClick={(e) => e.stopPropagation()}><div className="modal-art" style={{ backgroundImage: `linear-gradient(0deg, #15151a 0%, transparent 70%), url(${selected.image})` }}><button className="close" onClick={() => setSelected(null)}>×</button>{playing && <div className="player"><div className="play-ring">▶</div><p>Now playing: {selected.name}</p></div>}</div><div className="modal-body"><h2>{selected.name}</h2><p className="metadata"><b>{selected.year}</b><span>{selected.rating}</span><span>{selected.duration}</span><span className="quality">HD</span></p><p>An unforgettable story unfolds when everything familiar is put on the line. Watch now, only on StreamFlix.</p><div className="hero-buttons"><button className="play" onClick={() => setPlaying(true)}>▶ <span>Play</span></button><button className="circle-action" onClick={() => addToList(selected)}>{myList.includes(selected.id) ? '✓' : '+'}</button><button className="circle-action" onClick={() => setNotice('Share link copied')}>↗</button></div><p className="genre-line"><b>Genres:</b> {selected.genre}, Award-winning, International</p></div></article></div>}
  </main>
}

function MovieRow({ label, titles: rowTitles, onSelect, onList, myList, empty }) {
  return <section className="movie-row">{label && <h2>{label}<Arrow /></h2>}{rowTitles.length ? <div className="cards">{rowTitles.map((title) => <article className="card" key={title.id} onClick={() => onSelect(title)}><img src={title.image} alt={title.name} /><div className="card-overlay"><div><button onClick={(e) => { e.stopPropagation(); onSelect(title) }} className="mini-play">▶</button><button onClick={(e) => { e.stopPropagation(); onList(title) }} className="mini-add">{myList.includes(title.id) ? '✓' : '+'}</button></div><p>{title.name}</p><small>{title.year} · {title.genre}</small></div></article>)}</div> : empty && <div className="empty-state"><span>＋</span><p>Save a title to find it here.</p></div>}</section>
}
export default App
