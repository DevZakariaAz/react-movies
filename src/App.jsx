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
  const [featuredMovie, setFeaturedMovie] = useState(null);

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
      if (movies.length > 0) {
        const details = await getMovieDetails(movies[0].movie_id);
        setFeaturedMovie(details);
      }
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
      <nav className="sticky top-0 z-40 border-b border-slate-800/50 bg-slate-950/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3 group cursor-pointer">
            <div className="relative w-10 h-10 rounded-lg bg-gradient-to-br from-red-500 via-red-600 to-red-700 flex items-center justify-center shadow-lg group-hover:shadow-red-500/50 transition-all duration-300">
              <span className="text-white font-bold text-xl">▶</span>
              <div className="absolute inset-0 rounded-lg bg-red-500/20 opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
            <div className="flex flex-col">
              <h1 className="text-2xl font-bold bg-gradient-to-r from-red-500 via-red-400 to-orange-500 bg-clip-text text-transparent">
                Netflix4You
              </h1>
              <p className="text-xs text-slate-400 -mt-1">Discovery Engine</p>
            </div>
          </div>

          <div className="flex gap-3 items-center">
            <button
              onClick={() => setViewMode('discover')}
              className={`px-6 py-2 rounded-full font-semibold transition-all duration-300 ${
                viewMode === 'discover'
                  ? 'bg-gradient-to-r from-red-500 to-red-600 text-white shadow-lg shadow-red-500/30'
                  : 'text-slate-300 hover:text-white border border-slate-700/50 hover:border-slate-600'
              }`}
            >
              Discover
            </button>
            <button
              onClick={() => setViewMode('favorites')}
              className={`px-6 py-2 rounded-full font-semibold transition-all duration-300 flex items-center gap-2 ${
                viewMode === 'favorites'
                  ? 'bg-gradient-to-r from-red-500 to-red-600 text-white shadow-lg shadow-red-500/30'
                  : 'text-slate-300 hover:text-white border border-slate-700/50 hover:border-slate-600'
              }`}
            >
              <span>♥</span>
              <span>({favorites.length})</span>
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
              <div className="mb-16">
                {featuredMovie && (
                  <div 
                    className="relative rounded-2xl overflow-hidden mb-8 cursor-pointer group"
                    onClick={() => openTrailerModal(featuredMovie.id)}
                  >
                    {/* Featured Movie Banner */}
                    <div className="relative h-96 bg-gradient-to-r from-slate-800 to-slate-900">
                      <img
                        src={`https://image.tmdb.org/t/p/w1280${featuredMovie.backdrop_path}`}
                        alt={featuredMovie.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-r from-black via-transparent to-transparent opacity-60" />
                    </div>

                    {/* Featured Content Overlay */}
                    <div className="absolute inset-0 flex flex-col justify-end p-8">
                      <div>
                        <div className="flex items-center gap-2 mb-3">
                          <span className="inline-block bg-gradient-to-r from-red-500 to-red-600 text-white px-3 py-1 rounded-full text-xs font-bold">
                            ⭐ Featured
                          </span>
                          <span className="text-sm text-slate-300">
                            {featuredMovie.vote_average ? `${featuredMovie.vote_average.toFixed(1)}/10` : 'N/A'}
                          </span>
                        </div>
                        <h2 className="text-4xl font-bold mb-3 text-balance">{featuredMovie.title}</h2>
                        <p className="text-slate-200 line-clamp-2 mb-4 max-w-2xl">
                          {featuredMovie.overview}
                        </p>
                        <button className="inline-flex items-center gap-2 bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white px-6 py-3 rounded-lg font-semibold transition-all shadow-lg hover:shadow-red-500/30 flex items-center justify-center gap-2">
                          <span>▶</span>
                          <span>Watch Trailer</span>
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* HERO & SEARCH */}
                <div>
                  <h2 className="text-4xl font-bold mb-2 text-balance">
                    Find Your Next Favorite <span className="bg-gradient-to-r from-red-500 to-orange-500 bg-clip-text text-transparent">Movie</span>
                  </h2>
                  <p className="text-slate-400 mb-6">
                    Search, explore and discover from thousands of movies
                  </p>
                  <Search searchTerm={searchTerm} setSearchTerm={setSearchTerm} />
                </div>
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
                Your Favorite <span className="bg-gradient-to-r from-red-500 to-orange-500 bg-clip-text text-transparent">Movies</span>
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
        <div className="fixed inset-0 bg-black/95 flex items-center justify-center p-4 z-50 backdrop-blur-md">
          <div className="bg-gradient-to-b from-slate-800 to-slate-900 rounded-2xl max-w-4xl w-full shadow-2xl border border-slate-700/50 overflow-hidden max-h-[90vh] overflow-y-auto">
            {/* Header with Close Button */}
            <div className="sticky top-0 z-10 bg-gradient-to-r from-slate-800 via-slate-800 to-slate-900 border-b border-slate-700/50 px-6 py-4 flex items-center justify-between backdrop-blur-sm">
              <h2 className="text-2xl font-bold text-white">{selectedMovie.title}</h2>
              <button
                onClick={() => closeTrailerModal()}
                className="text-slate-400 hover:text-white transition-colors p-2 hover:bg-slate-700/50 rounded-lg"
                aria-label="Close modal"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Content Container */}
            <div className="p-6 space-y-6">
              {/* Trailer Section */}
              <div className="space-y-3">
                <h3 className="text-lg font-semibold text-white">Trailer</h3>
                {trailerUrl ? (
                  <div className="relative rounded-xl overflow-hidden bg-slate-900 aspect-video shadow-lg">
                    <iframe
                      className="w-full h-full"
                      src={trailerUrl.replace('watch?v=', 'embed/')}
                      allow="autoplay"
                      allowFullScreen
                      title="Movie trailer"
                    ></iframe>
                  </div>
                ) : (
                  <div className="w-full h-64 bg-gradient-to-br from-slate-800 to-slate-900 rounded-xl flex items-center justify-center border border-slate-700/50">
                    <p className="text-slate-400 text-center">
                      <span className="text-2xl mb-2 block">🎬</span>
                      No trailer available
                    </p>
                  </div>
                )}
              </div>

              {/* Movie Info Grid */}
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {/* Rating */}
                {selectedMovie.vote_average && (
                  <div className="bg-slate-800/50 rounded-lg p-4 border border-slate-700/30">
                    <p className="text-xs text-slate-400 font-medium mb-1">Rating</p>
                    <p className="text-lg font-bold text-yellow-400 flex items-center gap-1">
                      ⭐ {selectedMovie.vote_average.toFixed(1)}/10
                    </p>
                  </div>
                )}

                {/* Release Date */}
                {selectedMovie.release_date && (
                  <div className="bg-slate-800/50 rounded-lg p-4 border border-slate-700/30">
                    <p className="text-xs text-slate-400 font-medium mb-1">Release Date</p>
                    <p className="text-lg font-bold text-white">
                      {new Date(selectedMovie.release_date).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric'
                      })}
                    </p>
                  </div>
                )}

                {/* Popularity */}
                {selectedMovie.popularity && (
                  <div className="bg-slate-800/50 rounded-lg p-4 border border-slate-700/30">
                    <p className="text-xs text-slate-400 font-medium mb-1">Popularity</p>
                    <p className="text-lg font-bold text-red-400">
                      {selectedMovie.popularity.toFixed(0)}
                    </p>
                  </div>
                )}
              </div>

              {/* Overview Section */}
              <div className="space-y-3">
                <h3 className="text-lg font-semibold text-white">Overview</h3>
                <p className="text-slate-300 leading-relaxed text-sm md:text-base">
                  {selectedMovie.overview || 'No overview available for this movie.'}
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3 pt-4">
                <button
                  onClick={() => closeTrailerModal()}
                  className="flex-1 bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white px-6 py-3 rounded-lg font-semibold transition-all shadow-lg hover:shadow-red-500/30 flex items-center justify-center gap-2"
                >
                  <span>❤️</span>
                  <span>Add to Favorites</span>
                </button>
                <button
                  onClick={() => closeTrailerModal()}
                  className="flex-1 bg-slate-700 hover:bg-slate-600 text-white px-6 py-3 rounded-lg font-semibold transition-all border border-slate-600"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* FOOTER */}
      <footer className="mt-20 border-t border-slate-800 bg-slate-950 py-8 text-center text-slate-400">
        <p>© {new Date().getFullYear()} Netflix4You | Your Personal Movie Discovery Platform</p>
        <p>Made with ❤️ by <a href="https://github.com/DevZakariaAz" target="_blank" className="text-red-500 hover:text-red-400">Developer Zakaria Azizi</a></p>
      </footer>
    </main>
  );
}
