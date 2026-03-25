import express from 'express';
import multer from 'multer';
import dotenv from 'dotenv';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';
import { createServer } from 'http';
import { Server } from 'socket.io';
import connectDB from './config/db.js';
import authRoutes from './routes/auth.js';
import bookRoutes from './routes/book.js';
import collectionRoutes from './routes/collection.js';

// Load environment variables
dotenv.config();

// ES Module __dirname alternative
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Initialize Express app
const app = express();

// Create HTTP server
const httpServer = createServer(app);

// Initialize Socket.IO
const io = new Server(httpServer, {
    cors: {
        origin: ['http://localhost:5176', 'http://localhost:3000', 'http://localhost:5173'],
        credentials: true
    }
});

// Store io instance for use in controllers
export { io };

// Socket.IO connection handling
io.on('connection', (socket) => {
    console.log('📡 Client connected:', socket.id);
    
    socket.on('join-user-room', (userId) => {
        socket.join(`user-${userId}`);
        console.log(`📡 User ${userId} joined their room`);
    });
    
    socket.on('disconnect', () => {
        console.log('📡 Client disconnected:', socket.id);
    });
});

// Connect to MongoDB
connectDB();

/**
 * Middleware
 */

// CORS - Allow frontend to make requests
app.use(
    cors({
        origin: ['http://localhost:5176', 'http://localhost:3000'], // Vite and CRA default ports
        credentials: true,
    })
);

// Body parser - Parse JSON requests
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Create uploads directory if it doesn't exist
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
    console.log('📁 Created uploads directory');
}

// Serve static files from uploads directory
app.use('/uploads', express.static(uploadsDir));

/**
 * Routes
 */

// Health check route
app.get('/', (req, res) => {
    res.json({
        success: true,
        message: 'Cosmic Sync API is running',
        version: '1.0.0',
        endpoints: {
            auth: '/api/auth',
            books: '/api/books',
        },
    });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/books', bookRoutes);
app.use('/api/collections', collectionRoutes);

// 404 handler
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: 'Route not found',
    });
});

// Global error handler
app.use((err, req, res, next) => {
    console.error('Error:', err);

    // Multer errors
    if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
            return res.status(400).json({
                success: false,
                message: 'File too large. Maximum size is 50MB',
            });
        }
        return res.status(400).json({
            success: false,
            message: err.message,
        });
    }

    // Other errors
    res.status(err.status || 500).json({
        success: false,
        message: err.message || 'Internal server error',
    });
});

/**
 * Start Server
 */
const PORT = process.env.PORT || 3555;

httpServer.listen(PORT, () => {
    console.log('');
    console.log('🚀 ========================================');
    console.log(`🚀 Server running on port ${PORT}`);
    console.log(`🚀 Environment: ${process.env.NODE_ENV || 'development'}`);
    console.log(`🚀 API URL: http://localhost:${PORT}`);
    console.log('🚀 ========================================');
    console.log('');
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
    console.error('❌ Unhandled Rejection:', err);
    // Close server & exit process
    process.exit(1);
});
