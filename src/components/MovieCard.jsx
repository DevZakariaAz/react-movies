'use client';

import { useState } from 'react';
import { addToFavorites } from '../appwrite';

export default function MovieCard({ movie, onClick, onFavoritesChange }) {
  const [isFavorited, setIsFavorited] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleFavorite = async (e) => {
    e.stopPropagation();
    setIsLoading(true);
    try {
      await addToFavorites(movie);
      setIsFavorited(true);
      onFavoritesChange?.();
    } catch (error) {
      console.error('Error adding to favorites:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div
      className="group cursor-pointer"
      onClick={onClick}
    >
      <div className="relative overflow-hidden rounded-lg aspect-[3/4] bg-slate-800">
        <img
          src={`https://image.tmdb.org/t/p/w500${movie.poster_path}`}
          alt={movie.title}
          className="w-full h-full object-cover group-hover:scale-110 transition duration-300"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent opacity-0 group-hover:opacity-100 transition duration-300 flex flex-col justify-between p-3">
          <button
            onClick={handleFavorite}
            disabled={isLoading}
            className="self-end bg-red-600 hover:bg-red-700 text-white p-2 rounded-lg transition disabled:opacity-50"
          >
            ♥
          </button>
          <div>
            <p className="text-xs text-slate-300">Watch Trailer</p>
          </div>
        </div>
      </div>
      <div className="mt-3">
        <p className="text-sm font-semibold text-white line-clamp-2">
          {movie.title}
        </p>
        {movie.vote_average && (
          <p className="text-xs text-slate-400 mt-1">
            ⭐ {movie.vote_average.toFixed(1)}
          </p>
        )}
      </div>
    </div>
  );
}
