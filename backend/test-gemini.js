import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';
dotenv.config();

const run = async () => {
    console.log('Testing Gemini API...');
    console.log('Using latest model: gemini-2.5-flash');
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
        console.error('❌ No API KEY found in .env');
        return;
    }
    console.log('✅ API KEY found:', key.substring(0, 5) + '...');

    const genAI = new GoogleGenerativeAI(key);
    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

    try {
        const result = await model.generateContent('Explain how AI works in one sentence.');
        console.log('✅ Generation Success:', result.response.text());
    } catch (error) {
        console.error('❌ Generation Failed:', error.message);
        if (error.response) {
            console.error('Response:', error.response);
        }
        
        // Check if it's a quota error
        if (error.message.includes('429') || error.message.includes('quota')) {
            console.log('');
            console.log('💡 SOLUTION: Your API key has exceeded its free tier quota.');
            console.log('   Options:');
            console.log('   1. Wait until quota resets (usually at midnight UTC)');
            console.log('   2. Get a new API key from https://aistudio.google.com/app/apikey');
            console.log('   3. Upgrade to a paid Google Cloud account for unlimited quota');
        }
    }
};

run();
