import fs from 'fs';
import pdfParse from 'pdf-parse';
import mammoth from 'mammoth';
import epub from 'epub-parser';
import { extractTextFromImage, extractTextFromPDFWithGemini } from './geminiService.js';

/**
 * Extraction Service
 * Handles text extraction from various file formats
 */

/**
 * Extract text from PDF
 */
const extractTextFromPDF = async (filePath) => {
    const dataBuffer = fs.readFileSync(filePath);
    const data = await pdfParse(dataBuffer);
    console.log(`🔎 DEBUG: PDF Parse extracted ${data.text.length} characters.`);

    let text = data.text;
    if (text.length < 100) {
        console.warn('⚠️ PDF extracted text is too short. Attempting Gemini Vision Fallback...');
        try {
            text = await extractTextFromPDFWithGemini(filePath);
            console.log(`✅ Gemini Vision extracted ${text.length} characters.`);
        } catch (visionError) {
            console.error('❌ Gemini Vision also failed:', visionError.message);
        }
    }

    return {
        text: text,
        pages: data.numpages,
        meta: data.info
    };
};

/**
 * Extract text from DOCX
 */
const extractTextFromDOCX = async (filePath) => {
    const buffer = fs.readFileSync(filePath);
    const result = await mammoth.extractRawText({ buffer });
    return {
        text: result.value,
        pages: 1,
        meta: {}
    };
};

/**
 * Extract text from EPUB
 */
const extractTextFromEPUB = async (filePath) => {
    return new Promise((resolve, reject) => {
        const book = epub();
        let fullText = '';
        let chapterCount = 0;

        book.on('error', reject);
        
        book.on('end', () => {
            console.log(`📚 EPUB parsed: ${chapterCount} chapters found`);
            resolve({
                text: fullText,
                chapters: chapterCount,
                meta: {
                    title: book.metadata.title,
                    author: book.metadata.creator,
                    language: book.metadata.language
                }
            });
        });

        book.on('chapter', (chapter) => {
            chapterCount++;
            if (chapter.title && chapter.content) {
                // Clean HTML content
                const textContent = chapter.content
                    .replace(/<[^>]*>/g, '')
                    .replace(/&nbsp;/g, ' ')
                    .replace(/&amp;/g, '&')
                    .replace(/&lt;/g, '<')
                    .replace(/&gt;/g, '>')
                    .replace(/&quot;/g, '"')
                    .trim();
                fullText += chapter.title + '\n\n' + textContent + '\n\n';
            }
        });

        book.open(filePath, 'binary');
        book.parse();
    });
};

/**
 * Main Extraction Function
 */
export const extractText = async (filePath, mimeType) => {
    try {
        console.log(`Extracting text from ${mimeType}...`);

        if (mimeType === 'application/pdf') {
            return await extractTextFromPDF(filePath);
        }

        if (mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
            return await extractTextFromDOCX(filePath);
        }

        // EPUB support
        if (mimeType === 'application/epub+zip' || mimeType === 'application/x-mobipocket-ebook' || 
            filePath.toLowerCase().endsWith('.epub')) {
            return await extractTextFromEPUB(filePath);
        }

        if (mimeType.startsWith('image/')) {
            const text = await extractTextFromImage(filePath, mimeType);
            return {
                text: text,
                pages: 1,
                meta: { type: 'image' }
            };
        }

        throw new Error(`Unsupported file type: ${mimeType}`);
    } catch (error) {
        console.error('Extraction error:', error);
        throw error;
    }
};

export const splitIntoChapters = (text, type = 'book') => {
    try {
        const safeText = (text || "").trim();
        if (!safeText) return [{ chapterNumber: 1, chapterTitle: 'Full Text', content: "No content found.", wordCount: 0 }];

        let chapters = [];

        if (type === 'poem') {
            // Split poem into stanzas (sections separated by double newlines)
            const stanzas = safeText.split(/\n\s*\n/);

            // If it's a very short poem or no clear stanzas, just return as one
            if (stanzas.length <= 1) {
                return [{
                    chapterNumber: 1,
                    chapterTitle: 'Complete Poem',
                    content: safeText,
                    wordCount: countWords(safeText)
                }];
            }

            // Group stanzas into sections if there are many, to avoid too many small fragments
            const sectionSize = Math.max(1, Math.ceil(stanzas.length / 5));
            for (let i = 0; i < stanzas.length; i += sectionSize) {
                const chunk = stanzas.slice(i, i + sectionSize).join('\n\n');
                chapters.push({
                    chapterNumber: Math.floor(i / sectionSize) + 1,
                    chapterTitle: `Stanza Block ${Math.floor(i / sectionSize) + 1}`,
                    content: chunk,
                    wordCount: countWords(chunk)
                });
            }
            return chapters;
        }

        // Enhanced chapter patterns - including subheadings and sections
        const chapterPatterns = [
            // Standard chapter patterns
            /Chapter\s+(\d+)[:\s\-]*(.*?)(?=\n|$)/gi,
            /CHAPTER\s+(\d+)[:\s\-]*(.*?)(?=\n|$)/g,
            /Ch\.\s+(\d+)[:\s\-]*(.*?)(?=\n|$)/gi,
            // Section patterns
            /Section\s+(\d+)[:\s\-]*(.*?)(?=\n|$)/gi,
            /Part\s+(\d+)[:\s\-]*(.*?)(?=\n|$)/gi,
            /BOOK\s+(\d+)[:\s\-]*(.*?)(?=\n|$)/gi,
            /Volume\s+(\d+)[:\s\-]*(.*?)(?=\n|$)/gi,
            // Subheading patterns - various formats
            /^\s*(\d+\.\d+)\s+(.{3,60})/gm,  // 1.1 Title
            /^\s*(\d+\.\d+\.\d+)\s+(.{3,60})/gm,  // 1.1.1 Title
            /^\s*([IVX]+)\.\s+(.{3,60})/gm,  // Roman numerals I. Title
            /^\s*([A-Z])\)\s+(.{3,60})/gm,  // A) Title
            // Heading style subheadings
            /^\s*#{1,6}\s+(.{3,60})/gm,  // # Title
            // Common subheadings in books
            /^(?:Chapter|Ch)\s+([A-Z]+)\s*[:\-]?\s*(.*?)(?=\n|$)/gim,
            // Pattern for "The Title" style chapters
            /(?:^|\n)([A-Z][A-Za-z\s]{10,60})(?:\n|$)/g,
        ];

        let matches = [];
        for (const pattern of chapterPatterns) {
            const patternMatches = [...safeText.matchAll(pattern)];
            if (patternMatches.length > 1) {
                matches = patternMatches;
                console.log(`📖 Found ${matches.length} chapters with pattern: ${pattern}`);
                break;
            }
        }

        if (matches.length === 0) {
            // Fallback: Split by length if it's a large text but no markers found
            if (safeText.length > 10000) {
                const chunkSize = 8000;
                const chunks = [];
                for (let i = 0; i < safeText.length; i += chunkSize) {
                    chunks.push(safeText.substring(i, i + chunkSize));
                }
                return chunks.map((content, idx) => ({
                    chapterNumber: idx + 1,
                    chapterTitle: `Part ${idx + 1}`,
                    content,
                    wordCount: countWords(content)
                }));
            }

            return [
                {
                    chapterNumber: 1,
                    chapterTitle: 'Full Text',
                    content: safeText,
                    wordCount: countWords(safeText),
                },
            ];
        }

        // Extract chapters based on matches
        for (let i = 0; i < matches.length; i++) {
            const match = matches[i];
            const chapterNumber = parseInt(match[1]) || (i + 1);
            const chapterTitle = match[2] ? match[2].trim() : (match[1] ? match[1].trim() : `Section ${i + 1}`);
            const startPos = match.index;
            const endPos = i < matches.length - 1 ? matches[i + 1].index : safeText.length;
            const content = safeText.substring(startPos, endPos).trim();

            if (content.length > 100) {
                chapters.push({
                    chapterNumber,
                    chapterTitle: chapterTitle || `Chapter ${chapterNumber}`,
                    content,
                    wordCount: countWords(content),
                });
            }
        }

        console.log(`📖 Total chapters found: ${chapters.length}`);
        return chapters.length > 0 ? chapters : [{ chapterNumber: 1, chapterTitle: 'Full Text', content: safeText, wordCount: countWords(safeText) }];
    } catch (error) {
        console.error('Error splitting into chapters:', error);
        return [{ chapterNumber: 1, chapterTitle: 'Full Text', content: text || "Processing error.", wordCount: 0 }];
    }
};

export const countWords = (text) => {
    if (!text) return 0;
    // Handle double-bytes/CJK languages if any, but focus on standard splitting for now
    return text.trim().split(/\s+/).filter(word => word.length > 0).length;
};

export const cleanText = (text) => {
    if (!text) return "";
    return text
        .replace(/\r\n/g, '\n')
        .replace(/\r/g, '\n')
        .replace(/[ \t]+/g, ' ') // Normalize spaces/tabs
        .replace(/(\n ){2,}/g, '\n\n') // Normalize multiple newlines with spaces
        .replace(/\n{3,}/g, '\n\n') // Max 2 newlines
        .trim();
};
