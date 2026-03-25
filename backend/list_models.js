import dotenv from 'dotenv';
dotenv.config();

const run = async () => {
    const key = process.env.GEMINI_API_KEY;
    console.log('Testing raw API access...');

    try {
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${key}`);
        const data = await response.json();

        if (data.error) {
            console.error('❌ API Error:', data.error);
        } else {
            console.log('✅ Available Models:');
            // Filter for content generation models
            const models = data.models
                .filter(m => m.supportedGenerationMethods.includes('generateContent'))
                .map(m => m.name.replace('models/', ''));
            console.log(models.join('\n'));
        }
    } catch (error) {
        console.error('❌ Network Error:', error.message);
    }
};

run();
