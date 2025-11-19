'use client';

import { useEffect, useState } from 'react';
import Search from './components/search';
import MovieCard from './components/MovieCard';
import Spinner from './components/spinner';
import Sidebar from './components/sidebar';
import { useDebounce } from 'react-use';
import {
  getTrendingMovies,
  updateSearchCount,
  getPopularMovies,
  getMovieTrailer,
  getMovieDetails,
  getFavorites,
} from './appwrite';

export default function App() {
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [movieList, setMovieList] = useState([]);
  const [errorMessage, setErrorMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [trendingMovies, setTrendingMovies] = useState([]);
  const [popularMovies, setPopularMovies] = useState([]);
  const [selectedMovie, setSelectedMovie] = useState(null);
  const [trailerUrl, setTrailerUrl] = useState(null);
  const [favorites, setFavorites] = useState([]);
  const [viewMode, setViewMode] = useState('discover');
  const [selectedGenre, setSelectedGenre] = useState(null);
  const [sortBy, setSortBy] = useState('popularity');
  const [searchHistory, setSearchHistory] = useState([]);

  useDebounce(() => setDebouncedSearchTerm(searchTerm), 500, [searchTerm]);

  const fetchMovies = async (query = '', genre = null, sort = 'popularity') => {
    setIsLoading(true);
    setErrorMessage('');

    try {
      let endpoint = 'https://api.themoviedb.org/3';

      if (query) {
        endpoint += `/search/movie?query=${encodeURIComponent(query)}`;
      } else if (genre) {
        endpoint += `/discover/movie?with_genres=${genre}&sort_by=${sort}.desc`;
      } else {
        endpoint += `/discover/movie?sort_by=${sort}.desc`;
      }

      const response = await fetch(endpoint, {
        method: 'GET',
        headers: {
          accept: 'application/json',
          Authorization: `Bearer ${import.meta.env.VITE_TMDB_API_KEY}`,
        },
      });

      if (!response.ok) throw new Error('Failed to fetch movies');

      const data = await response.json();
      setMovieList(data.results || []);

      if (query && data.results.length > 0) {
        await updateSearchCount(query, data.results[0]);
        setSearchHistory((prev) => [
          query,
          ...prev.filter((item) => item !== query),
        ].slice(0, 5));
      }
    } catch (error) {
      console.error(error);
      setErrorMessage('Error fetching movies. Please try again later.');
    } finally {
      setIsLoading(false);
    }
  };

  const loadTrendingMovies = async () => {
    try {
      const movies = await getTrendingMovies();
      setTrendingMovies(movies);
    } catch (error) {
      console.error(error);
    }
  };

  const loadPopularMovies = async () => {
    const movies = await getPopularMovies();
    setPopularMovies(movies);
  };

  const loadFavorites = async () => {
    const faves = await getFavorites();
    setFavorites(faves);
  };

  const openTrailerModal = async (movieId) => {
    const trailer = await getMovieTrailer(movieId);
    const details = await getMovieDetails(movieId);
    setSelectedMovie(details);
    setTrailerUrl(trailer);
  };

  const closeTrailerModal = () => {
    setSelectedMovie(null);
    setTrailerUrl(null);
  };

  useEffect(() => {
    loadTrendingMovies();
    loadPopularMovies();
    loadFavorites();
  }, []);

  useEffect(() => {
    if (viewMode === 'discover') {
      if (debouncedSearchTerm) {
        fetchMovies(debouncedSearchTerm, null, sortBy);
      } else if (selectedGenre) {
        fetchMovies('', selectedGenre, sortBy);
      } else {
        fetchMovies('', null, sortBy);
      }
    }
  }, [debouncedSearchTerm, selectedGenre, sortBy, viewMode]);

  return (
    <main className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 text-white">
      {/* NAVIGATION */}
      <nav className="sticky top-0 z-40 border-b border-slate-800 bg-slate-950/95 backdrop-blur">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-500 to-purple-600 bg-clip-text text-transparent">
            CineFind
          </h1>
          <div className="flex gap-4 items-center">
            <button
              onClick={() => setViewMode('discover')}
              className={`px-4 py-2 rounded-lg font-medium transition ${
                viewMode === 'discover'
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Discover
            </button>
            <button
              onClick={() => setViewMode('favorites')}
              className={`px-4 py-2 rounded-lg font-medium transition ${
                viewMode === 'favorites'
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              ♥ Favorites ({favorites.length})
            </button>
          </div>
        </div>
      </nav>

      {/* MAIN CONTENT */}
      <div className="flex">
        {/* SIDEBAR */}
        {viewMode === 'discover' && (
          <Sidebar
            selectedGenre={selectedGenre}
            onGenreSelect={setSelectedGenre}
            sortBy={sortBy}
            onSortChange={setSortBy}
            searchHistory={searchHistory}
            onSearchHistoryClick={(term) => setSearchTerm(term)}
          />
        )}

        {/* CONTENT AREA */}
        <div className="flex-1">
          {viewMode === 'discover' && (
            <div className="max-w-7xl mx-auto px-4 py-12">
              {/* HERO & SEARCH */}
              <div className="mb-12">
                <h2 className="text-4xl font-bold mb-2 text-balance">
                  Find Your Next Favorite <span className="text-blue-500">Movie</span>
                </h2>
                <p className="text-slate-400 mb-6">
                  Search, explore and discover from thousands of movies
                </p>
                <Search searchTerm={searchTerm} setSearchTerm={setSearchTerm} />
              </div>

              {/* TRENDING SECTION */}
              {!debouncedSearchTerm && !selectedGenre && trendingMovies.length > 0 && (
                <section className="mb-16">
                  <h3 className="text-2xl font-bold mb-6 flex items-center gap-2">
                    🔥 Trending Now
                  </h3>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                    {trendingMovies.map((movie, index) => (
                      <div
                        key={movie.$id}
                        className="group cursor-pointer"
                        onClick={() => openTrailerModal(movie.movie_id)}
                      >
                        <div className="relative overflow-hidden rounded-lg aspect-[3/4] bg-slate-800">
                          <img
                            src={movie.poster_url || "/placeholder.svg"}
                            alt={movie.title}
                            className="w-full h-full object-cover group-hover:scale-110 transition duration-300"
                          />
                          <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition flex items-center justify-center">
                            <div className="text-center">
                              <p className="text-sm text-slate-300">#{index + 1}</p>
                              <p className="text-xs text-slate-400">Trending</p>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* POPULAR MOVIES SECTION */}
              {!debouncedSearchTerm && !selectedGenre && popularMovies.length > 0 && (
                <section className="mb-16">
                  <h3 className="text-2xl font-bold mb-6 flex items-center gap-2">
                    ⭐ Popular Now
                  </h3>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                    {popularMovies.map((movie) => (
                      <MovieCard
                        key={movie.id}
                        movie={movie}
                        onClick={() => openTrailerModal(movie.id)}
                        onFavoritesChange={loadFavorites}
                      />
                    ))}
                  </div>
                </section>
              )}

              {/* SEARCH/FILTER RESULTS */}
              <section>
                <h3 className="text-2xl font-bold mb-6">
                  {debouncedSearchTerm
                    ? `Search Results for "${debouncedSearchTerm}"`
                    : selectedGenre
                    ? 'Movies by Genre'
                    : 'All Movies'}
                </h3>

                {isLoading ? (
                  <Spinner />
                ) : errorMessage ? (
                  <div className="text-center py-12">
                    <p className="text-red-400 text-lg">{errorMessage}</p>
                  </div>
                ) : movieList.length === 0 ? (
                  <div className="text-center py-12">
                    <p className="text-slate-400 text-lg">No movies found</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                    {movieList.map((movie) => (
                      <MovieCard
                        key={movie.id}
                        movie={movie}
                        onClick={() => openTrailerModal(movie.id)}
                        onFavoritesChange={loadFavorites}
                      />
                    ))}
                  </div>
                )}
              </section>
            </div>
          )}

          {viewMode === 'favorites' && (
            <div className="max-w-7xl mx-auto px-4 py-12">
              <h2 className="text-4xl font-bold mb-8">
                Your Favorite <span className="text-blue-500">Movies</span>
              </h2>

              {favorites.length === 0 ? (
                <div className="text-center py-16">
                  <p className="text-slate-400 text-xl">
                    No favorites yet. Start adding movies! ♥
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                  {favorites.map((movie) => (
                    <div
                      key={movie.$id}
                      className="group cursor-pointer"
                      onClick={() => openTrailerModal(movie.movie_id)}
                    >
                      <div className="relative overflow-hidden rounded-lg aspect-[3/4] bg-slate-800">
                        <img
                          src={movie.poster_url || "/placeholder.svg"}
                          alt={movie.title}
                          className="w-full h-full object-cover group-hover:scale-110 transition duration-300"
                        />
                        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition flex items-center justify-center">
                          <button
                            className="bg-red-600 hover:bg-red-700 text-white px-3 py-2 rounded-lg text-sm font-medium transition"
                            onClick={(e) => {
                              e.stopPropagation();
                              // Remove from favorites
                            }}
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                      <p className="mt-2 text-sm text-slate-300 line-clamp-2">
                        {movie.title}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* TRAILER MODAL */}
      {selectedMovie && (
        <div className="fixed inset-0 bg-black/90 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
          <div className="bg-slate-900 rounded-xl max-w-2xl w-full shadow-2xl border border-slate-800 overflow-hidden">
            <div className="p-6">
              <h2 className="text-2xl font-bold mb-4">{selectedMovie.title}</h2>

              {trailerUrl ? (
                <iframe
                  className="w-full h-64 rounded-lg mb-4"
                  src={trailerUrl.replace('watch?v=', 'embed/')}
                  allow="autoplay"
                ></iframe>
              ) : (
                <div className="w-full h-64 bg-slate-800 rounded-lg mb-4 flex items-center justify-center">
                  <p className="text-slate-400">No trailer available</p>
                </div>
              )}

              <div className="mb-4">
                <p className="text-slate-300 mb-2">{selectedMovie.overview}</p>
                <div className="flex gap-4 text-sm text-slate-400">
                  {selectedMovie.release_date && (
                    <span>📅 {selectedMovie.release_date}</span>
                  )}
                  {selectedMovie.vote_average && (
                    <span>⭐ {selectedMovie.vote_average.toFixed(1)}</span>
                  )}
                </div>
              </div>

              <button
                className="w-full bg-slate-800 hover:bg-slate-700 text-white px-4 py-2 rounded-lg font-medium transition"
                onClick={() => closeTrailerModal()}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* FOOTER */}
      <footer className="mt-20 border-t border-slate-800 bg-slate-950 py-8 text-center text-slate-400">
        <p>© {new Date().getFullYear()} CineFind | Your Personal Movie Discovery Platform</p>
      </footer>
    </main>
  );
}
