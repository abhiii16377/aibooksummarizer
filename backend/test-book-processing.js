import { extractText } from './services/extractionService.js';
import { generateFullAnalysis } from './services/geminiService.js';
import Book from './models/Book.js';
import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

const testBookProcessing = async () => {
    try {
        console.log('🧪 Testing book processing fix...');

        // Connect to MongoDB
        await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/ai-book-summarizer');
        console.log('✅ Connected to MongoDB');

        // Test with the resume PDF that was causing the error
        const resumePath = './uploads/1767546331263-135447052-Praveen-Kumar-Resume.pdf';

        console.log('📖 Testing text extraction...');
        const extractionResult = await extractText(resumePath, 'application/pdf');
        console.log(`🔎 Extracted text length: ${extractionResult.text.length}`);
        console.log(`🔎 First 500 chars: ${extractionResult.text.substring(0, 500)}`);

        // Test full analysis
        console.log('🤖 Testing full analysis...');
        const analysis = await generateFullAnalysis(extractionResult.text, 'Praveen Kumar Resume', 'book', 'English');

        console.log('📊 Analysis Result:');
        console.log('Summary:', analysis.summary);
        console.log('Characters:', analysis.characters.length);
        console.log('Relationships:', analysis.relationships.length);

        if (analysis.summary === 'ERROR: CONTENT_INSUFFICIENT') {
            console.log('❌ Still getting CONTENT_INSUFFICIENT error');
        } else {
            console.log('✅ Analysis completed successfully');
        }

        await mongoose.disconnect();
        console.log('✅ Test completed');

    } catch (error) {
        console.error('❌ Test failed:', error.message);
        await mongoose.disconnect();
    }
};

testBookProcessing();
