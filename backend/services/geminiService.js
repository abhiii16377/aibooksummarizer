import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';
import fs from 'fs';

dotenv.config();

/**
 * Gemini AI Service - Production Grade
 */

// Initialize Gemini AI with API key
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Primary and Fallback Models - Using latest fastest models
const MODELS = [
    'gemini-2.5-flash',
    'gemini-2.0-flash-lite',
    'gemini-2.0-flash',
    'gemini-1.5-flash'
];

const MODEL_NAME = MODELS[0];
const FALLBACK_MODELS = MODELS.slice(1);

console.log('🔧 Gemini API Service Initialized');

/**
 * Helper to call model with retry logic and multiple fallbacks
 */
const generateWithRetry = async (prompt, isJson = false, maxRetries = 3) => {
    let lastError = null;

    // Try each model in the list
    for (let modelIndex = 0; modelIndex < MODELS.length; modelIndex++) {
        const currentModel = MODELS[modelIndex];

        for (let retry = 0; retry < maxRetries; retry++) {
            try {
                console.log(`🤖 Trying model: ${currentModel} (attempt ${retry + 1})`);

                const model = genAI.getGenerativeModel({
                    model: currentModel,
                    generationConfig: isJson ? {
                        responseMimeType: "application/json",
                        temperature: 0.7,
                        maxOutputTokens: 8192
                    } : undefined
                });

                const result = await model.generateContent(prompt);
                return { result, model: currentModel };

            } catch (error) {
                lastError = error;
                console.warn(`⚠️ Model ${currentModel} failed: ${error.message}`);

                // Check if it's a quota error - don't retry same model
                if (error.message.includes('429') || error.message.includes('quota')) {
                    console.warn(`💰 Quota exceeded for ${currentModel}, trying next model...`);
                    break; // Move to next model
                }

                // Check if it's a rate limit error - wait and retry
                if (error.message.includes('rate limit') || error.message.includes('Too Many Requests')) {
                    const waitTime = Math.pow(2, retry) * 1000; // Exponential backoff
                    console.log(`⏳ Rate limited. Waiting ${waitTime}ms before retry...`);
                    await new Promise(resolve => setTimeout(resolve, waitTime));
                    continue;
                }

                // For other errors, try again immediately
                if (retry < maxRetries - 1) {
                    await new Promise(resolve => setTimeout(resolve, 500));
                }
            }
        }
    }

    // All models failed
    console.error('❌ All Gemini models failed:', lastError?.message);
    throw new Error(`AI service unavailable: ${lastError?.message || 'All models failed'}`);
};

/**
 * Generate overall book summary in specific language
 */
export const generateOverallSummary = async (text, title, language = 'English') => {
    try {
        const result = await generateFullAnalysis(text, title, 'book', language);
        return result.summary;
    } catch (error) {
        throw new Error(`Failed to generate summary: ${error.message}`);
    }
};

const getLanguagePrompt = (language) => {
    if (language === 'Tamil') {
        return `IMPORTANT: THE ENTIRE RESPONSE MUST BE IN PURE, ACADEMIC TAMIL. 
DO NOT USE ANY ENGLISH WORDS OR TRANSLITERATION. 
Use formal Tamil (Chentamil) appropriate for literary analysis. 
Ensure native grammar and high-quality vocabulary.`;
    }
    return `The output must be in ${language}.`;
};

/**
 * Generate chapter-wise summary
 */
export const generateChapterSummary = async (chapterText, chapterNumber, chapterTitle, language = 'English') => {
    try {
        const truncatedText = chapterText.substring(0, 30000);

        const prompt = `You are a world-class literary scholar and polyglot. Provide a deep, content-aware, and highly specific summary of the following chapter/section. 
${getLanguagePrompt(language)}
Avoid generic phrasing. Describe specific actions, revelations, and thematic shifts in detail.
Title: ${chapterTitle || 'Untitled'}
Chapter/Section Number: ${chapterNumber}
Content: ${truncatedText}`;

        const result = await generateWithRetry(prompt, false);
        return await result.result.response.text();
    } catch (error) {
        console.error('Error in chapter summary:', error.message);
        // We only end up here if ALL models fail or rate limit throws up
        if (error.message.includes('429') || error.message.includes('quota')) {
            return language === 'Tamil'
                ? `[API இல்லை - மீண்டும் முயற்சி செய்யவும்]`
                : `[API quota exceeded - please try again later]`;
        }
        return language === 'Tamil' ? `[இந்த பகுதிக்கான சுருக்கம் கிடைக்கவில்லை]` : `[Summary unavailable for this section in ${language}]`;
    }
};

/**
 * Translate text to target language
 */
export const translateSummary = async (text, targetLanguage) => {
    try {
        const model = genAI.getGenerativeModel({ model: MODEL_NAME });
        const prompt = `Translate the following text to ${targetLanguage}. 
${getLanguagePrompt(targetLanguage)}
Maintain the scholarly tone and academic rigor.
Text: ${text}`;
        const result = await model.generateContent(prompt);
        return result.response.text();
    } catch (error) {
        return text; // Fallback to original
    }
};

/**
 * Get summary size configuration
 */
const getSummarySizeConfig = (summarySize = 'medium') => {
    const configs = {
        small: {
            summaryWords: 150,
            audioWords: 60,
            characters: 3,
            relationships: 2,
            quiz: 3,
            keywords: 5,
        },
        medium: {
            summaryWords: 400,
            audioWords: 120,
            characters: 6,
            relationships: 5,
            quiz: 5,
            keywords: 10,
        },
        large: {
            summaryWords: 800,
            audioWords: 200,
            characters: 12,
            relationships: 10,
            quiz: 10,
            keywords: 20,
        },
    };
    return configs[summarySize] || configs.medium;
};

/**
 * Generate full analysis in one call
 */
export const generateFullAnalysis = async (text, title, type = 'book', language = 'English', summarySize = 'medium') => {
    try {
        console.log(`🤖 Generating ${summarySize} analysis for "${title}" in ${language}...`);
        const config = getSummarySizeConfig(summarySize);
        const truncatedText = text.substring(0, 40000);

        const langPrompt = getLanguagePrompt(language);

        const contentSpecificPrompt = type === 'poem'
            ? `Analyze this poem. Identify deep themes, rhythm, symbolism, and emotional resonance. ${langPrompt}`
            : `Analyze this book. Provide a comprehensive summary, identify key characters, and map their relationships. ${langPrompt}`;

        const prompt = `You are a world-class literary critic and multi-lingual scholar. ${contentSpecificPrompt}
The title is "${title}".
CRITICAL: All text fields in the JSON (summary, descriptions, relationship labels, character traits, quiz) MUST BE WRITTEN ENTIRELY IN ${language.toUpperCase()}.
IF THE LANGUAGE IS TAMIL, USE PURE TAMIL ONLY. NO ENGLISH MIXING.

IMPORTANT: Analyze the text thoroughly to identify ALL characters, their roles, and their relationships with each other.
- Include protagonists, antagonists, supporting characters, and minor characters
- Map ALL relationships: family, friends, enemies, romantic, professional, etc.
- Identify character appearances in different parts of the text

Return high-quality JSON data with the following structure:
{
  "summary": "Full academic analysis summary (${config.summaryWords} words minimum)",
  "audioSummary": "A concise, engaging script for an audio narrator (${config.audioWords} words)",
  "characters": [
    { 
      "name": "Character Name (in ${language})", 
      "description": "Detailed character description with traits, background, and motivations (in ${language})", 
      "role": "protagonist/antagonist/supporting/minor",
      "appearances": [1, 2, 3],
      "keywords": ["trait1", "trait2", "trait3"]
    }
  ],
  "relationships": [
    { 
      "source": "Character A Name", 
      "target": "Character B Name", 
      "relationship": "Relationship label (friend/enemy/family/romantic/professional/rival/mentor)", 
      "description": "Detailed explanation of the relationship and how it develops (in ${language})",
      "type": "positive/negative/neutral" 
    }
  ],
  "keywords": ["theme1", "theme2", "setting1", "genre1"],
  "quiz": [
    {
      "question": "Question (in ${language})",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "answer": "Correct Option",
      "explanation": "Detailed explanation (in ${language})"
    }
  ]
}

Generate EXACTLY up to ${config.characters} characters and ${config.relationships} relationships.
For each character, include their role and specific traits.
For each relationship, explain the dynamic between characters.

SAFEGUARD: If the provided 'Content' is garbage, empty, or clearly insufficient to generate a summary (e.g. just page numbers or metadata), YOU MUST RETURN THIS ERROR JSON:
{
  "summary": "ERROR: CONTENT_INSUFFICIENT",
  "characters": [],
  "relationships": [],
  "quiz": []
}
DO NOT make up a summary based on the Title alone. Trust the Content.

Content: ${truncatedText}`;

        const result = await generateWithRetry(prompt, true);
        const response = await result.result.response;
        const resultText = response.text();

        try {
            return JSON.parse(resultText);
        } catch (e) {
            const jsonStart = resultText.indexOf('{');
            const jsonEnd = resultText.lastIndexOf('}');
            if (jsonStart !== -1 && jsonEnd !== -1) {
                return JSON.parse(resultText.substring(jsonStart, jsonEnd + 1));
            }
            throw e;
        }

    } catch (error) {
        console.error('❌ AI Analysis Failed:', error.message);
        throw error;
    }
};

/**
 * Extract text from PDF using Gemini Vision (Fallback for scanned docs)
 */
export const extractTextFromPDFWithGemini = async (filePath) => {
    try {
        console.log('👁️ Vision Fallback: Sending PDF to Gemini for OCR...');
        const model = genAI.getGenerativeModel({ model: MODEL_NAME });
        const fileBuffer = fs.readFileSync(filePath);
        const prompt = "Extract all text from this document exactly as it appears. Preserve chapter structure if possible.";

        const part = {
            inlineData: {
                data: fileBuffer.toString('base64'),
                mimeType: 'application/pdf',
            },
        };

        const result = await model.generateContent([prompt, part]);
        return result.response.text();
    } catch (error) {
        console.error('❌ Gemini Vision extraction failed:', error.message);
        throw error;
    }
};

/**
 * Extract text from images using Vision
 */
export const extractTextFromImage = async (imagePath, mimeType) => {
    try {
        const model = genAI.getGenerativeModel({ model: MODEL_NAME });
        const imageBuffer = fs.readFileSync(imagePath);
        const prompt = "Extract all text from this image exactly as it appears. If it is a page from a book, preserve the formatting as much as possible.";
        const imagePart = { inlineData: { data: imageBuffer.toString('base64'), mimeType: mimeType } };
        const result = await model.generateContent([prompt, imagePart]);
        return result.response.text();
    } catch (error) {
        console.error('Image extraction error:', error.message);
        return "Failed to extract text from image.";
    }
};
