import NodeCache from 'node-cache';

/**
 * Cache Service
 * Provides in-memory caching for AI responses to reduce API costs
 */

const cache = new NodeCache({ 
    stdTTL: 24 * 60 * 60, // 24 hours default TTL
    checkperiod: 60 * 60, // Check for expired keys every hour
    maxKeys: 1000 // Maximum number of keys
});

/**
 * Generate cache key for AI requests
 */
export const generateCacheKey = (type, ...params) => {
    return `${type}:${params.map(p => String(p).substring(0, 50)).join(':')}`;
};

/**
 * Get cached response
 */
export const getCached = (key) => {
    try {
        const cached = cache.get(key);
        if (cached) {
            console.log(`⚡ Cache hit for key: ${key.substring(0, 30)}...`);
            return cached;
        }
        return null;
    } catch (error) {
        console.error('Cache get error:', error);
        return null;
    }
};

/**
 * Set cached response
 */
export const setCached = (key, value, ttl = 86400) => {
    try {
        cache.set(key, value, ttl);
        console.log(`💾 Cached response for key: ${key.substring(0, 30)}... (TTL: ${ttl}s)`);
        return true;
    } catch (error) {
        console.error('Cache set error:', error);
        return false;
    }
};

/**
 * Invalidate cache for specific type
 */
export const invalidateCache = (pattern) => {
    try {
        const keys = cache.keys();
        const keysToDelete = keys.filter(key => key.startsWith(pattern));
        keysToDelete.forEach(key => cache.del(key));
        console.log(`🗑️ Invalidated ${keysToDelete.length} cache entries for pattern: ${pattern}`);
        return keysToDelete.length;
    } catch (error) {
        console.error('Cache invalidate error:', error);
        return 0;
    }
};

/**
 * Get cache statistics
 */
export const getCacheStats = () => {
    try {
        const keys = cache.keys();
        return {
            totalKeys: keys.length,
            hits: cache.getStats().hits,
            misses: cache.getStats().misses,
            hitRate: cache.getStats().hits / (cache.getStats().hits + cache.getStats().misses) * 100 || 0
        };
    } catch (error) {
        return { error: error.message };
    }
};

/**
 * Clear all cache
 */
export const clearCache = () => {
    try {
        cache.flushAll();
        console.log('🗑️ Cache cleared');
        return true;
    } catch (error) {
        console.error('Cache clear error:', error);
        return false;
    }
};

export default {
    generateCacheKey,
    getCached,
    setCached,
    invalidateCache,
    getCacheStats,
    clearCache
};
