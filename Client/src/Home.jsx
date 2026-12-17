import { useEffect, useMemo, useRef, useState } from "react";
import {
  getMovies,
  getWatchlist,
  addMovieToWatchlist,
  removeMovieFromWatchlist,
} from "../Services/api.js";
import heroFallback from "./assets/hero.png";
import "./App.css";
import { useAuth } from "./context/useAuth.js";
import ThemeToggle from "./Components/ThemeToggle.jsx";
import { useNavigate } from "react-router-dom";

// Convert MongoDB movie documents to the existing UI's data format.
const fallbackPoster = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 900"><rect width="600" height="900" fill="#202127"/><text x="300" y="450" text-anchor="middle" fill="#b5b5bd" font-family="sans-serif" font-size="32">No poster available</text></svg>',
)}`;

function formatDuration(runtime) {
  if (
    typeof runtime !== "number" ||
    !Number.isFinite(runtime) ||
    runtime <= 0
  ) {
    return "Runtime unavailable";
  }
  const minutes = Math.floor(runtime);
  const hours = Math.floor(minutes / 60);
  return hours ? `${hours}h ${minutes % 60}m` : `${minutes}m`;
}

function normalizeMovie(movie) {
  const genres = Array.isArray(movie.genres) ? movie.genres : [];
  return {
    id: movie._id,
    name: movie.title || "Untitled movie",
    year: movie.year || "Unknown year",
    rating: movie.rated || "Not rated",
    duration: formatDuration(movie.runtime),
    genre: genres[0] || "Uncategorized",
    genres,
    image: movie.poster || fallbackPoster,
    description: movie.fullplot || movie.plot || "No description available.",
    imdbRating:
      typeof movie.imdb?.rating === "number" ? movie.imdb.rating : null,
  };
}

const Arrow = () => <span aria-hidden='true'>›</span>;

function App() {
  const [titles, setTitles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);
  const [activeNav, setActiveNav] = useState("Home");
  const [query, setQuery] = useState("");
  const [savedMovies, setSavedMovies] = useState([]);
  const [watchlistLoading, setWatchlistLoading] = useState(true);
  const [watchlistError, setWatchlistError] = useState("");
  const watchlistBusy = useRef(false);

  const myList = savedMovies.map((movie) => movie.id);
  const [selected, setSelected] = useState(null);
  const [playing, setPlaying] = useState(false);
  const [notice, setNotice] = useState("");
  const [profileOpen, setProfileOpen] = useState(false);
  const genre = "";
  const year = "";
  const rating = "";
  // Load the catalog from Express / MongoDB Atlas when the page opens.

  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
        await logout();
        navigate("/login", { replace: true });
    } catch (error) {
        console.error("Logout failed:", error);
        setNotice("Unable to logout. Please try again.");
    }
}; 
  
  useEffect(() => {
    let cancelled = false;

    async function loadMovies() {
      setLoading(true);
      setError("");
      try {
        const data = await getMovies({
          search: query.trim(),
          genre,
          year,
          rating,
        });
        if (data?.success !== true || !Array.isArray(data.movies)) {
          throw new Error("Unexpected movies API response");
        }
        if (!cancelled) {
          setTitles(
            data.movies.filter((movie) => movie?._id).map(normalizeMovie),
          );
        }
      } catch (err) {
        if (!cancelled) {
          console.error("Movies API error:", err);
          setError(
            "Could not load movies. Check the backend server and try again.",
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    const timer = setTimeout(() => {
      loadMovies();
    }, 350);
  
    return () => {
      clearTimeout(timer);
      cancelled = true;
    };
  }, [retry, query, genre, year, rating]);

  useEffect(() => {
    let cancelled = false;

    const loadWatchlist = async () => {
      setWatchlistLoading(true);
      setWatchlistError("");

      try {
        const data = await getWatchlist();

        if (!cancelled) {
          setSavedMovies(data.movies.map(normalizeMovie));
        }
      } catch (error) {
        if (!cancelled) {
          setWatchlistError("Unable to load watchlist");
          console.error("Watchlist Error:", error);
        }
      } finally {
        if (!cancelled) {
          setWatchlistLoading(false);
        }
      }
    };

    loadWatchlist();

    return () => {
      cancelled = true;
    };
  }, [user?.id]);

  
  const featured =
    titles.find((title) => title.image !== fallbackPoster) || titles[0];
  const shownTitles = useMemo(
    () =>
      titles.filter((title) =>
        title.name.toLowerCase().includes(query.toLowerCase()),
      ),
    [titles, query],
  );
  const addToList = async (title) => {
    if (watchlistBusy.current || watchlistLoading) return;

    if (watchlistError) {
        setNotice("Unable to load watchlist. Please refresh.");
        return;
    }

    watchlistBusy.current = true;

    try {
        const included = myList.includes(title.id);

        if (included) {
            await removeMovieFromWatchlist(title.id);

            setSavedMovies(current =>
                current.filter(movie => movie.id !== title.id)
            );

            setNotice(`${title.name} removed from My List`);

        } else {
            await addMovieToWatchlist(title.id);

            setSavedMovies(current => [
                title,
                ...current
            ]);

            setNotice(`${title.name} added to My List`);
        }

    } catch (error) {
        console.error("Watchlist Error:", error);

        setNotice(
            error.response?.data?.message ||
            "Unable to update watchlist"
        );
    } finally {
        watchlistBusy.current = false;
        setTimeout(() => setNotice(""), 2600);
    }
};
  const selectTitle = (title) => {
    setSelected(title);
    setPlaying(false);
  };
  const rows = [
    ["Popular on StreamNest", shownTitles.slice(0, 16)],
    ["Explore the collection", shownTitles.slice(16, 33)],
    ["Keep watching", shownTitles.slice(33)],
  ];
  return (
    <main className='app-shell'>
      <header className='topbar'>
        <button
          className='brand'
          onClick={() => setActiveNav("Home")}
          aria-label='StreamNest home'
        >
          <span className='brand-mark'>S</span><i>Stream</i>Nest
        </button>
        <nav>
          {["Home", "TV Shows", "Movies", "New & Popular", "My List"].map(
            (item) => (
              <button
                key={item}
                className={activeNav === item ? "active" : ""}
                onClick={() => {
                  setActiveNav(item);
                  if (item === "My List") setQuery("");
                }}
              >
                {item}
              </button>
            ),
          )}
        </nav>
        <div className='header-actions'>
          <ThemeToggle />
          <label className='search'>
            <span>⌕</span>
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder='Search titles'
            />
          </label>
          <button
            className='icon-btn'
            onClick={() => setNotice("No new notifications")}
            aria-label='Notifications'
          >
            ♢
          </button>
          <button
            className='avatar'
            onClick={() => setProfileOpen(!profileOpen)}
            aria-label='Open profile menu'
          >
            A
          </button>
          {profileOpen && (
            <div className='profile-menu'>
              <b>{user?.name || "User"}</b>
              <p>{user?.email}</p>
              <button onClick={() => setNotice("Profile settings opened")}>
                Manage profiles
              </button>
              <button onClick={handleLogout}>
                Sign out
              </button>
            </div>
          )}
        </div>
      </header>
      <section
        className='hero'
        style={{
          backgroundImage: `linear-gradient(90deg, #08090d 4%, rgba(8,9,13,.58) 42%, rgba(8,9,13,.12) 77%, #08090d 100%), linear-gradient(0deg, #08090d 0%, transparent 44%), url("${featured?.image || heroFallback}"), url("${heroFallback}")`,
        }}
      >
        <div className='hero-content'>
          <p className='series-tag'>
            S T R E A M N E S T &nbsp; O R I G I N A L S
          </p>
          <h1>{featured ? featured.name : "STREAMNEST"}</h1>
          <p className='hero-copy'>
            {featured?.description ||
              (loading
                ? "Loading your movie catalog..."
                : "Explore your movie catalog.")}
          </p>
          <div className='hero-buttons'>
            <button
              className='play'
              disabled={!featured}
              onClick={() => {
                if (!featured) return;
                setSelected(featured);
                setPlaying(true);
              }}
            >
              ▶ <span>Play</span>
            </button>
            <button
              className='more'
              disabled={!featured}
              onClick={() => featured && selectTitle(featured)}
            >
              ⓘ <span>More Info</span>
            </button>
          </div>
        </div>
        <button className='sound' onClick={() => setNotice("Sound toggled")}>
          ⌁
        </button>
        <span className='age'>{featured?.rating || "Not rated"}</span>
      </section>
      <section className='content'>
        {loading ? (
          <div className='page-intro' role='status'>
            <h2>Loading movies...</h2>
          </div>
        ) : error ? (
          <div className='page-intro' role='alert'>
            <h2>Unable to load movies</h2>
            <p>{error}</p>
            <button
              className='more'
              onClick={() => setRetry((value) => value + 1)}
            >
              Try again
            </button>
          </div>
        ) : activeNav === "My List" ? (
          <>
            <div className='page-intro'>
              <h2>My List</h2>
              <p>
                {myList.length
                  ? "Your saved titles"
                  : "Your list is waiting for its first favourite."}
              </p>
            </div>
            <MovieRow
              titles={savedMovies}
              onSelect={selectTitle}
              onList={addToList}
              myList={myList}
              empty
            />
          </>
        ) : shownTitles.length === 0 ? (
          <div className='page-intro'>
            <h2>No movies found</h2>
          </div>
        ) : (
          rows
            .filter(([, rowTitles]) => rowTitles.length > 0)
            .map(([label, rowTitles]) => (
              <MovieRow
                key={label}
                label={label}
                titles={rowTitles}
                onSelect={selectTitle}
                onList={addToList}
                myList={myList}
              />
            ))
        )}
      </section>
      {notice && <div className='toast'>✓ {notice}</div>}
      {selected && (
        <div className='modal-backdrop' onClick={() => setSelected(null)}>
          <article
            className='detail-modal'
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className='modal-art'
              style={{
                backgroundImage: `linear-gradient(0deg, #15151a 0%, transparent 70%), url("${selected.image}"), url("${heroFallback}")`,
              }}
            >
              <button className='close' onClick={() => setSelected(null)}>
                ×
              </button>
              {playing && (
                <div className='player'>
                  <div className='play-ring'>▶</div>
                  <p>Video playback is not available for this movie.</p>
                </div>
              )}
            </div>
            <div className='modal-body'>
              <h2>{selected.name}</h2>
              <p className='metadata'>
                <b>{selected.year}</b>
                <span>{selected.rating}</span>
                <span>{selected.duration}</span>
                {selected.imdbRating !== null && (
                  <span className='quality'>IMDb {selected.imdbRating}/10</span>
                )}
              </p>
              <p>{selected.description}</p>
              <div className='hero-buttons'>
                <button className='play' onClick={() => setPlaying(true)}>
                  ▶ <span>Play</span>
                </button>
                <button
                  className='circle-action'
                  onClick={() => addToList(selected)}
                >
                  {myList.includes(selected.id) ? "✓" : "+"}
                </button>
                <button
                  className='circle-action'
                  onClick={() => setNotice("Sharing is not configured yet")}
                >
                  ↗
                </button>
              </div>
              <p className='genre-line'>
                <b>Genres:</b> {selected.genres.join(", ") || "Uncategorized"}
              </p>
            </div>
          </article>
        </div>
      )}
    </main>
  );
}

function MovieRow({
  label,
  titles: rowTitles,
  onSelect,
  onList,
  myList,
  empty,
}) {
  return (
    <section className='movie-row'>
      {label && (
        <h2>
          {label}
          <Arrow />
        </h2>
      )}
      {rowTitles.length ? (
        <div className='cards'>
          {rowTitles.map((title) => (
            <article
              className='card'
              key={title.id}
              onClick={() => onSelect(title)}
            >
              <img
                src={title.image}
                alt={title.name}
                loading='lazy'
                onError={(event) => {
                  if (
                    event.currentTarget.getAttribute("src") !== fallbackPoster
                  ) {
                    event.currentTarget.src = fallbackPoster;
                  }
                }}
              />
              <div className='card-overlay'>
                <div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelect(title);
                    }}
                    className='mini-play'
                  >
                    ▶
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onList(title);
                    }}
                    className='mini-add'
                  >
                    {myList.includes(title.id) ? "✓" : "+"}
                  </button>
                </div>
                <p>{title.name}</p>
                <small>
                  {title.year} · {title.genre}
                </small>
              </div>
            </article>
          ))}
        </div>
      ) : (
        empty && (
          <div className='empty-state'>
            <span>＋</span>
            <p>Save a title to find it here.</p>
          </div>
        )
      )}
    </section>
  );
}
export default App;
