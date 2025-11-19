import { Client, Databases, ID, Query } from 'appwrite';

// ENV VARIABLES
const PROJECT_ID = import.meta.env.VITE_APPWRITE_PROJECT_ID;
const DATABASE_ID = import.meta.env.VITE_APPWRITE_DATABASE_ID;
const COLLECTION_ID = import.meta.env.VITE_APPWRITE_COLLECTION_ID;

// TMDB CONFIG
const API_BASE_URL = 'https://api.themoviedb.org/3';
const API_KEY = import.meta.env.VITE_TMDB_API_KEY;

const API_OPTIONS = {
  method: 'GET',
  headers: {
    accept: 'application/json',
    Authorization: `Bearer ${API_KEY}`,
  },
};

// APPWRITE CLIENT
const client = new Client()
  .setEndpoint('https://fra.cloud.appwrite.io/v1')
  .setProject(PROJECT_ID);

const database = new Databases(client);

// --------------------------------------------------
//  SAVE / UPDATE SEARCH COUNT
// --------------------------------------------------
export const updateSearchCount = async (searchTerm, movie) => {
  try {
    const result = await database.listDocuments(DATABASE_ID, COLLECTION_ID, [
      Query.equal('searchTerm', searchTerm),
    ]);

    if (result.documents.length > 0) {
      // Update count
      const doc = result.documents[0];
      await database.updateDocument(DATABASE_ID, COLLECTION_ID, doc.$id, {
        count: doc.count + 1,
      });
    } else {
      // Create new document
      await database.createDocument(DATABASE_ID, COLLECTION_ID, ID.unique(), {
        searchTerm,
        count: 1,
        movie_id: movie.id,
        poster_url: `https://image.tmdb.org/t/p/w500${movie.poster_path}`,
      });
    }
  } catch (error) {
    console.error('Error updating search count:', error);
  }
};

// --------------------------------------------------
//  GET TRENDING MOVIES FROM APPWRITE
// --------------------------------------------------
export const getTrendingMovies = async () => {
  try {
    const result = await database.listDocuments(DATABASE_ID, COLLECTION_ID, [
      Query.limit(5),
      Query.orderDesc('count'),
    ]);

    return result.documents;
  } catch (error) {
    console.error('Error fetching trending movies:', error);
    return [];
  }
};

// --------------------------------------------------
//  TMDB: POPULAR MOVIES
// --------------------------------------------------
export const getPopularMovies = async () => {
  try {
    const response = await fetch(
      `${API_BASE_URL}/movie/popular?language=en-US&page=1`,
      API_OPTIONS
    );

    if (!response.ok) throw new Error('Failed to fetch popular movies');

    const data = await response.json();
    return data.results;
  } catch (error) {
    console.error('Error getting popular movies:', error);
    return [];
  }
};

// --------------------------------------------------
//  TMDB: MOVIE DETAILS
// --------------------------------------------------
export const getMovieDetails = async (movieId) => {
  try {
    const response = await fetch(
      `${API_BASE_URL}/movie/${movieId}?language=en-US`,
      API_OPTIONS
    );

    if (!response.ok) throw new Error('Failed to fetch movie details');

    return await response.json();
  } catch (error) {
    console.error('Error fetching movie details:', error);
    return null;
  }
};

// --------------------------------------------------
//  TMDB: MOVIE TRAILER (YOUTUBE)
// --------------------------------------------------
export const getMovieTrailer = async (movieId) => {
  try {
    const response = await fetch(
      `${API_BASE_URL}/movie/${movieId}/videos?language=en-US`,
      API_OPTIONS
    );

    if (!response.ok) throw new Error('Failed to fetch trailer');

    const data = await response.json();

    const trailer = data.results.find(
      (vid) => vid.type === 'Trailer' && vid.site === 'YouTube'
    );

    return trailer ? `https://www.youtube.com/watch?v=${trailer.key}` : null;
  } catch (error) {
    console.error('Error fetching trailer:', error);
    return null;
  }
};

// --------------------------------------------------
//  FAVORITES (SAVE TO APPWRITE)
// --------------------------------------------------
export const addToFavorites = async (movie) => {
  try {
    await database.createDocument(DATABASE_ID, COLLECTION_ID, ID.unique(), {
      isFavorite: true,
      movie_id: movie.id,
      title: movie.title,
      poster_url: `https://image.tmdb.org/t/p/w500${movie.poster_path}`,
      created_at: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Error adding to favorites:', error);
  }
};

// --------------------------------------------------
//  GET FAVORITES
// --------------------------------------------------
export const getFavorites = async () => {
  try {
    const result = await database.listDocuments(DATABASE_ID, COLLECTION_ID, [
      Query.equal('isFavorite', true),
    ]);

    return result.documents;
  } catch (error) {
    console.error('Error loading favorites:', error);
    return [];
  }
};
