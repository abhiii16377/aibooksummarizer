import pdfParse from 'pdf-parse';
import fs from 'fs';

/**
 * PDF Processing Service
 * Extracts text from PDF files and splits into chapters
 */

/**
 * Extract text from PDF file
 * @param {string} filePath - Path to PDF file
 * @returns {Promise<Object>} - Object containing text, pages, and metadata
 */
export const extractTextFromPDF = async (filePath) => {
    try {
        // Read PDF file as buffer
        const dataBuffer = fs.readFileSync(filePath);

        // Parse PDF
        const data = await pdfParse(dataBuffer);

        return {
            text: data.text,
            pages: data.numpages,
            info: data.info,
            metadata: data.metadata,
        };
    } catch (error) {
        console.error('Error extracting text from PDF:', error);
        throw new Error('Failed to extract text from PDF');
    }
};

/**
 * Split text into chapters
 * Uses common chapter markers like "Chapter 1", "CHAPTER ONE", etc.
 * @param {string} text - Full book text
 * @returns {Array} - Array of chapter objects
 */
export const splitIntoChapters = (text) => {
    try {
        // Common chapter patterns
        const chapterPatterns = [
            /Chapter\s+(\d+)[:\s\-]*(.*?)(?=\n)/gi,
            /CHAPTER\s+(\d+)[:\s\-]*(.*?)(?=\n)/g,
            /Ch\.\s+(\d+)[:\s\-]*(.*?)(?=\n)/gi,
            /(\d+)\.\s+(.*?)(?=\n)/g, // Numbered sections like "1. Introduction"
        ];

        let chapters = [];
        let matches = [];

        // Try each pattern to find chapter markers
        for (const pattern of chapterPatterns) {
            const patternMatches = [...text.matchAll(pattern)];
            if (patternMatches.length > 0) {
                matches = patternMatches;
                break;
            }
        }

        // If no chapters found, treat entire text as one chapter
        if (matches.length === 0) {
            return [
                {
                    chapterNumber: 1,
                    chapterTitle: 'Full Text',
                    content: text,
                    wordCount: text.split(/\s+/).length,
                },
            ];
        }

        // Extract chapters based on matches
        for (let i = 0; i < matches.length; i++) {
            const match = matches[i];
            const chapterNumber = parseInt(match[1]);
            const chapterTitle = match[2] ? match[2].trim() : '';

            // Get start position of this chapter
            const startPos = match.index;

            // Get end position (start of next chapter or end of text)
            const endPos = i < matches.length - 1 ? matches[i + 1].index : text.length;

            // Extract chapter content
            const content = text.substring(startPos, endPos).trim();

            chapters.push({
                chapterNumber,
                chapterTitle,
                content,
                wordCount: content.split(/\s+/).length,
            });
        }

        return chapters;
    } catch (error) {
        console.error('Error splitting into chapters:', error);
        // Return full text as single chapter if splitting fails
        return [
            {
                chapterNumber: 1,
                chapterTitle: 'Full Text',
                content: text,
                wordCount: text.split(/\s+/).length,
            },
        ];
    }
};

/**
 * Count words in text
 * @param {string} text - Text to count
 * @returns {number} - Word count
 */
export const countWords = (text) => {
    return text.split(/\s+/).filter(word => word.length > 0).length;
};

/**
 * Clean extracted text
 * Removes excessive whitespace and special characters
 * @param {string} text - Text to clean
 * @returns {string} - Cleaned text
 */
export const cleanText = (text) => {
    return text
        .replace(/\r\n/g, '\n')
        .replace(/[ \t]+/g, ' ')
        .replace(/\n{3,}/g, '\n\n')
        .trim();
};
