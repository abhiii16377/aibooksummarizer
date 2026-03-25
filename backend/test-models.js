import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';
dotenv.config();

const run = async () => {
    try {
        const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
        // Last ditch effort: try the generic 'gemini-1.5-flash-latest' and others often available 
        // to free tier users who might have confused keys.
        const modelsToTest = [
            'gemini-1.5-flash-latest',
            'gemini-1.0-pro-001',
            'gemini-1.0-pro-latest'
        ];

        for (const modelName of modelsToTest) {
            console.log(`\nTesting model: ${modelName}...`);
            try {
                const model = genAI.getGenerativeModel({ model: modelName });
                const result = await model.generateContent("Test.");
                console.log(`✅ SUCCESS: ${modelName} is working!`);
                process.exit(0);
            } catch (error) {
                console.error(`❌ FAILED: ${modelName} - ${error.message}`);
            }
        }
    } catch (error) {
        console.error('Fatal script error:', error);
    }
};

run();
