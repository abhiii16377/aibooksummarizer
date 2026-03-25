import axios from 'axios';

/**
 * API Service
 * Centralized API configuration and methods
 */

// Base URL for API
const API_BASE_URL = '/api';

// Create axios instance
const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Request interceptor - Add auth token to requests
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Response interceptor - Handle errors globally
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            // Unauthorized - clear token and redirect to login
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

/**
 * Authentication API
 */
export const authAPI = {
    // Register new user
    register: async (userData) => {
        const response = await api.post('/auth/register', userData);
        return response.data;
    },

    // Login user
    login: async (credentials) => {
        const response = await api.post('/auth/login', credentials);
        return response.data;
    },

    // Social Login
    socialLogin: async (socialData) => {
        const response = await api.post('/auth/social-login', socialData);
        return response.data;
    },

    // Get current user profile
    getProfile: async () => {
        const response = await api.get('/auth/me');
        return response.data;
    },

    // Update user profile
    updateProfile: async (userData) => {
        const response = await api.put('/auth/update', userData);
        return response.data;
    },
};

/**
 * Books API
 */
export const booksAPI = {
    // Upload a new book
    uploadBook: async (formData) => {
        const response = await api.post('/books/upload', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data;
    },

    // Get all books for current user
    getBooks: async () => {
        const response = await api.get('/books');
        return response.data;
    },

    // Search books
    searchBooks: async (query, type = 'all') => {
        const response = await api.get(`/books/search?q=${encodeURIComponent(query)}&type=${type}`);
        return response.data;
    },

    // Get book content for reading
    getBookContent: async (bookId) => {
        const response = await api.get(`/books/${bookId}/content`);
        return response.data;
    },

    // Get single book by ID
    getBook: async (bookId) => {
        const response = await api.get(`/books/${bookId}`);
        return response.data;
    },

    // Delete a book
    deleteBook: async (bookId) => {
        const response = await api.delete(`/books/${bookId}`);
        return response.data;
    },

    // Translate book summary
    translateBook: async (bookId, language) => {
        const response = await api.post(`/books/${bookId}/translate`, { language });
        return response.data;
    },

    // Get audio summary
    getAudioSummary: async (bookId) => {
        const response = await api.get(`/books/${bookId}/audio`);
        return response.data;
    },

    // Retry failed processing
    retryProcessing: async (bookId) => {
        const response = await api.post(`/books/${bookId}/retry`);
        return response.data;
    },

    // Update reading progress
    updateReadingProgress: async (bookId, progressData) => {
        const response = await api.put(`/books/${bookId}/progress`, progressData);
        return response.data;
    },

    // Add bookmark
    addBookmark: async (bookId, bookmarkData) => {
        const response = await api.post(`/books/${bookId}/bookmarks`, bookmarkData);
        return response.data;
    },

    // Remove bookmark
    removeBookmark: async (bookId, bookmarkId) => {
        const response = await api.delete(`/books/${bookId}/bookmarks/${bookmarkId}`);
        return response.data;
    },

    // Add note
    addNote: async (bookId, noteData) => {
        const response = await api.post(`/books/${bookId}/notes`, noteData);
        return response.data;
    },

    // Update note
    updateNote: async (bookId, noteId, content) => {
        const response = await api.put(`/books/${bookId}/notes/${noteId}`, { content });
        return response.data;
    },

    // Delete note
    deleteNote: async (bookId, noteId) => {
        const response = await api.delete(`/books/${bookId}/notes/${noteId}`);
        return response.data;
    },

    // Update rating
    updateRating: async (bookId, rating, review) => {
        const response = await api.put(`/books/${bookId}/rating`, { rating, review });
        return response.data;
    },
};

/**
 * Collections API
 */
export const collectionsAPI = {
    // Get all collections
    getCollections: async () => {
        const response = await api.get('/collections');
        return response.data;
    },

    // Get single collection
    getCollection: async (collectionId) => {
        const response = await api.get(`/collections/${collectionId}`);
        return response.data;
    },

    // Create collection
    createCollection: async (data) => {
        const response = await api.post('/collections', data);
        return response.data;
    },

    // Update collection
    updateCollection: async (collectionId, data) => {
        const response = await api.put(`/collections/${collectionId}`, data);
        return response.data;
    },

    // Delete collection
    deleteCollection: async (collectionId) => {
        const response = await api.delete(`/collections/${collectionId}`);
        return response.data;
    },

    // Add book to collection
    addBookToCollection: async (collectionId, bookId) => {
        const response = await api.post(`/collections/${collectionId}/books`, { bookId });
        return response.data;
    },

    // Remove book from collection
    removeBookFromCollection: async (collectionId, bookId) => {
        const response = await api.delete(`/collections/${collectionId}/books/${bookId}`);
        return response.data;
    },
};

export default api;
