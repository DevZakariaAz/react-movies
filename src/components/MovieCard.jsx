'use client';

import { useState } from 'react';
import { addToFavorites } from '../appwrite';

export default function MovieCard({ movie, onClick, onFavoritesChange }) {
  const [isFavorited, setIsFavorited] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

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
      className="group cursor-pointer h-full"
      onClick={onClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Image Container with Overlay */}
      <div className="relative overflow-hidden rounded-xl aspect-[3/4] bg-slate-800 shadow-lg transition-all duration-300 group-hover:shadow-2xl group-hover:shadow-red-500/20">
        <img
          src={`https://image.tmdb.org/t/p/w500${movie.poster_path}`}
          alt={movie.title}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
        />
        
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-between p-4">
          {/* Top Action Button */}
          <div className="flex justify-end">
            <button
              onClick={handleFavorite}
              disabled={isLoading}
              className="bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white p-2.5 rounded-lg transition-all duration-200 disabled:opacity-50 shadow-lg transform hover:scale-110"
              title={isFavorited ? 'Added to favorites' : 'Add to favorites'}
            >
              <span className="text-lg">{isFavorited ? '❤️' : '🤍'}</span>
            </button>
          </div>

          {/* Bottom Content */}
          <div>
            {/* Rating Badge */}
            {movie.vote_average && (
              <div className="mb-3 inline-flex items-center gap-1.5 bg-black/60 backdrop-blur-sm px-2.5 py-1.5 rounded-full border border-red-500/30">
                <span className="text-yellow-400 text-sm">⭐</span>
                <span className="text-white font-semibold text-sm">
                  {movie.vote_average.toFixed(1)}/10
                </span>
              </div>
            )}
            
            {/* Action Text */}
            <p className="text-xs text-slate-200 font-medium uppercase tracking-wider">
              ▶ Watch Now
            </p>
          </div>
        </div>
      </div>

      <div className="mt-4 space-y-2">
        <p className="text-sm font-bold text-white line-clamp-2 group-hover:text-red-400 transition-colors">
          {movie.title}
        </p>
        
        {/* Release Year */}
        {movie.release_date && (
          <p className="text-xs text-slate-400">
            {new Date(movie.release_date).getFullYear()}
          </p>
        )}
      </div>
    </div>
  );
}
