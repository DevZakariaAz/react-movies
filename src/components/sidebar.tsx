'use client';

const GENRES = [
  { id: 28, name: 'Action' },
  { id: 12, name: 'Adventure' },
  { id: 16, name: 'Animation' },
  { id: 35, name: 'Comedy' },
  { id: 80, name: 'Crime' },
  { id: 99, name: 'Documentary' },
  { id: 18, name: 'Drama' },
  { id: 10751, name: 'Family' },
  { id: 14, name: 'Fantasy' },
  { id: 36, name: 'History' },
  { id: 27, name: 'Horror' },
  { id: 10402, name: 'Music' },
  { id: 9648, name: 'Mystery' },
  { id: 10749, name: 'Romance' },
  { id: 878, name: 'Sci-Fi' },
  { id: 53, name: 'Thriller' },
];

export default function Sidebar({
  selectedGenre,
  onGenreSelect,
  sortBy,
  onSortChange,
  searchHistory,
  onSearchHistoryClick,
}) {
  return (
    <aside className="w-64 bg-slate-900 border-r border-slate-800 p-6 h-screen overflow-y-auto sticky top-16">
      {/* SORT OPTIONS */}
      <div className="mb-8">
        <h3 className="text-sm font-semibold text-slate-300 uppercase mb-4">
          Sort By
        </h3>
        <div className="space-y-2">
          {[
            { value: 'popularity', label: 'Popularity' },
            { value: 'revenue', label: 'Revenue' },
            { value: 'primary_release_date', label: 'Release Date' },
            { value: 'vote_average', label: 'Rating' },
          ].map((option) => (
            <button
              key={option.value}
              onClick={() => onSortChange(option.value)}
              className={`w-full text-left px-3 py-2 rounded-lg text-sm transition ${
                sortBy === option.value
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-400 hover:bg-slate-800'
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      {/* GENRES */}
      <div className="mb-8">
        <h3 className="text-sm font-semibold text-slate-300 uppercase mb-4">
          Genres
        </h3>
        <div className="space-y-2">
          <button
            onClick={() => onGenreSelect(null)}
            className={`w-full text-left px-3 py-2 rounded-lg text-sm transition ${
              !selectedGenre
                ? 'bg-blue-600 text-white'
                : 'text-slate-400 hover:bg-slate-800'
            }`}
          >
            All Genres
          </button>
          {GENRES.map((genre) => (
            <button
              key={genre.id}
              onClick={() => onGenreSelect(genre.id)}
              className={`w-full text-left px-3 py-2 rounded-lg text-sm transition ${
                selectedGenre === genre.id
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-400 hover:bg-slate-800'
              }`}
            >
              {genre.name}
            </button>
          ))}
        </div>
      </div>

      {/* SEARCH HISTORY */}
      {searchHistory.length > 0 && (
        <div>
          <h3 className="text-sm font-semibold text-slate-300 uppercase mb-4">
            Recent Searches
          </h3>
          <div className="space-y-2">
            {searchHistory.map((term) => (
              <button
                key={term}
                onClick={() => onSearchHistoryClick(term)}
                className="w-full text-left px-3 py-2 rounded-lg text-sm text-slate-400 hover:bg-slate-800 transition"
              >
                {term}
              </button>
            ))}
          </div>
        </div>
      )}
    </aside>
  );
}
