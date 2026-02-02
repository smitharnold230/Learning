require('dotenv').config({ path: '../.env' });
const { GoogleGenerativeAI } = require('@google/generative-ai');

const check = async () => {
    try {
        console.log('--- START MODEL CHECK ---');
        const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
        // This is a direct HTTP call wrapper usually, or we can just try generation
        // But since the SDK doesn't always expose listModels simply, let's use fetch again but cleaner

        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${process.env.GEMINI_API_KEY}&pageSize=50`);
        const data = await response.json();

        if (data.models) {
            console.log('Available Models:');
            data.models.forEach(m => {
                if (m.supportedGenerationMethods.includes('generateContent')) {
                    console.log(`MODEL: ${m.name}`);
                }
            });
        } else {
            console.log('No models returned. Error:', data);
        }
        console.log('--- END MODEL CHECK ---');
    } catch (e) {
        console.error('Check failed:', e);
    }
};

check();
