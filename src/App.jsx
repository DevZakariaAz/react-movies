import { useEffect, useState } from 'react';
import Search from './components/Search.jsx';
import Spinner from './components/Spinner.jsx';
import MovieCard from './components/MovieCard.jsx';
import { useDebounce } from 'react-use';
import {
  getTrendingMovies,
  updateSearchCount,
  getPopularMovies,
  getMovieTrailer,
  getMovieDetails,
} from './appwrite.js';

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

  useDebounce(() => setDebouncedSearchTerm(searchTerm), 500, [searchTerm]);

  const fetchMovies = async (query = '') => {
    setIsLoading(true);
    setErrorMessage('');

    try {
      const endpoint = query
        ? `https://api.themoviedb.org/3/search/movie?query=${encodeURIComponent(query)}`
        : `https://api.themoviedb.org/3/discover/movie?sort_by=popularity.desc`;

      const response = await fetch(endpoint, {
        method: 'GET',
        headers: {
          accept: 'application/json',
          Authorization: `Bearer ${import.meta.env.VITE_TMDB_API_KEY}`,
        },
      });

      if (!response.ok) throw new Error('Failed to fetch movies');

      const data = await response.json();
      if (data.Response === 'False') {
        setErrorMessage(data.Error || 'Failed to fetch movies');
        setMovieList([]);
        return;
      }

      setMovieList(data.results || []);

      if (query && data.results.length > 0) {
        await updateSearchCount(query, data.results[0]);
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
    fetchMovies(debouncedSearchTerm);
  }, [debouncedSearchTerm]);

  useEffect(() => {
    loadTrendingMovies();
    loadPopularMovies();
  }, []);

  return (
    <main className="min-h-screen bg-gray-950 text-white">

      {/* NAVIGATION */}
      <nav className="flex justify-between items-center px-8 py-5 bg-gray-900 shadow-lg sticky top-0 z-20">
        <h1 className="text-2xl font-bold text-gradient">MovieFinder</h1>
        <ul className="flex gap-6 text-lg">
          <li className="hover:text-blue-400 cursor-pointer">Home</li>
          <li className="hover:text-blue-400 cursor-pointer">Trending</li>
          <li className="hover:text-blue-400 cursor-pointer">Popular</li>
          <li className="hover:text-blue-400 cursor-pointer">Categories</li>
        </ul>
      </nav>

      {/* HERO */}
      <header className="max-w-4xl mx-auto text-center mt-12 px-4">
        <img src="./hero.png" alt="Hero Banner" className="mx-auto mb-6 w-64" />
        <h1 className="text-4xl font-bold mb-4">Find <span className="text-blue-400">Movies</span> You'll Love</h1>
        <p className="text-gray-300 mb-6">Search, explore and discover trending movies instantly.</p>
        <Search searchTerm={searchTerm} setSearchTerm={setSearchTerm} />
      </header>

      {/* TRENDING */}
      {trendingMovies.length > 0 && (
        <section className="mt-20 max-w-5xl mx-auto px-4">
          <h2 className="text-2xl font-semibold mb-4">🔥 Trending Movies</h2>
          <ul className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-6">
            {trendingMovies.map((movie, index) => (
              <li key={movie.$id} className="bg-gray-900 p-2 rounded-xl shadow-md hover:scale-105 transition">
                <img src={movie.poster_url} alt={movie.title} className="rounded-lg" />
                <p className="text-center mt-2 text-gray-300 text-sm">#{index + 1}</p>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* POPULAR MOVIES */}
      <section className="mt-20 max-w-6xl mx-auto px-4">
        <h2 className="text-2xl font-semibold mb-4">⭐ Popular Movies</h2>
        <ul className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-6">
          {popularMovies.map((movie) => (
            <li
              key={movie.id}
              onClick={() => openTrailerModal(movie.id)}
              className="cursor-pointer bg-gray-900 p-2 rounded-xl shadow-md hover:scale-105 transition"
            >
              <img src={`https://image.tmdb.org/t/p/w500${movie.poster_path}`} className="rounded-lg" />
              <p className="text-center mt-2 text-gray-300 text-sm">{movie.title}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* ALL MOVIES */}
      <section className="mt-20 max-w-6xl mx-auto px-4">
        <h2 className="text-2xl font-semibold mb-4">📽️ All Movies</h2>

        {isLoading ? (
          <Spinner />
        ) : errorMessage ? (
          <p className="text-red-500">{errorMessage}</p>
        ) : (
          <ul className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-6">
            {movieList.map((movie) => (
              <MovieCard key={movie.id} movie={movie} onClick={() => openTrailerModal(movie.id)} />
            ))}
          </ul>
        )}
      </section>

      {/* TRAILER MODAL */}
      {selectedMovie && (
        <div className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center p-4 z-50">
          <div className="bg-gray-900 p-6 rounded-xl max-w-2xl w-full shadow-xl">
            <h2 className="text-xl font-bold mb-4">{selectedMovie.title}</h2>
            {trailerUrl ? (
              <iframe
                className="w-full h-64 rounded-lg"
                src={trailerUrl.replace('watch?v=', 'embed/')}
                allow="autoplay"
              ></iframe>
            ) : (
              <p>No trailer available.</p>
            )}
            <p className="mt-2 text-gray-300">{selectedMovie.overview}</p>
            <button
              className="mt-4 bg-red-600 px-4 py-2 rounded-lg hover:bg-red-700"
              onClick={() => closeTrailerModal()}
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* FOOTER */}
      <footer className="mt-20 bg-gray-900 py-10 text-center text-gray-400">
        <p>© {new Date().getFullYear()} Version beta 1.0 | All Rights Reserved.</p>
        <p className="mt-2">Built with ❤️ by Developer Zakaria Azizi</p>
      </footer>

    </main>
  );
}
