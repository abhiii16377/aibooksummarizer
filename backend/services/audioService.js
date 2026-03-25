import gtts from 'gtts';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Audio Service for text-to-speech conversion
 * Generates audio files from text summaries
 */

/**
 * Generate audio from text using Google TTS
 * @param {string} text - Text to convert to speech
 * @param {string} language - Language code (default: 'en')
 * @param {string} bookId - Book ID for filename
 * @returns {Promise<Object>} - Object with audio file path and metadata
 */
export const generateAudio = async (text, language = 'en', bookId) => {
    try {
        // Create audio directory if it doesn't exist
        const audioDir = path.join(__dirname, '..', 'uploads', 'audio');
        if (!fs.existsSync(audioDir)) {
            fs.mkdirSync(audioDir, { recursive: true });
        }

        // Generate unique filename
        const fileName = `audio_${bookId}_${Date.now()}.mp3`;
        const filePath = path.join(audioDir, fileName);

        // Create gTTS instance
        const speech = new gtts(text, language);

        // Return promise that resolves when audio is saved
        return new Promise((resolve, reject) => {
            speech.save(filePath, (err) => {
                if (err) {
                    console.error('Error generating audio:', err);
                    reject(new Error('Failed to generate audio'));
                } else {
                    resolve({
                        filePath,
                        fileName,
                        language,
                        duration: estimateDuration(text),
                    });
                }
            });
        });
    } catch (error) {
        console.error('Error in generateAudio:', error);
        throw new Error('Failed to generate audio');
    }
};

/**
 * Estimate audio duration based on text length
 * Average speaking rate: ~150 words per minute
 * @param {string} text - Text content
 * @returns {number} - Estimated duration in seconds
 */
const estimateDuration = (text) => {
    const wordCount = text.split(/\s+/).length;
    const wordsPerMinute = 150;
    const durationMinutes = wordCount / wordsPerMinute;
    return Math.ceil(durationMinutes * 60); // Convert to seconds
};

/**
 * Delete audio file
 * @param {string} filePath - Path to audio file
 * @returns {Promise<boolean>} - Success status
 */
export const deleteAudio = async (filePath) => {
    try {
        if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
            return true;
        }
        return false;
    } catch (error) {
        console.error('Error deleting audio:', error);
        return false;
    }
};

/**
 * Get supported languages for TTS
 * @returns {Array} - Array of language objects
 */
export const getSupportedLanguages = () => {
    return [
        { code: 'en', name: 'English' },
        { code: 'es', name: 'Spanish' },
        { code: 'fr', name: 'French' },
        { code: 'de', name: 'German' },
        { code: 'it', name: 'Italian' },
        { code: 'pt', name: 'Portuguese' },
        { code: 'ru', name: 'Russian' },
        { code: 'zh', name: 'Chinese' },
        { code: 'ja', name: 'Japanese' },
        { code: 'ko', name: 'Korean' },
        { code: 'ar', name: 'Arabic' },
        { code: 'hi', name: 'Hindi' },
    ];
};
