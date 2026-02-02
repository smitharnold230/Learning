require('dotenv').config({ path: '../.env' });
const { GoogleGenerativeAI } = require('@google/generative-ai');

const listModels = async () => {
    try {
        const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
        // Note: The SDK doesn't have a direct 'listModels' method exposed easily in the main class in all versions,
        // but let's try a simple generation with a fallback model to see if we get a clearer error.

        console.log('Trying gemini-1.5-flash...');
        const model1 = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
        const result1 = await model1.generateContent("Hello");
        console.log('✅ gemini-1.5-flash worked!');

        console.log('Trying gemini-pro...');
        const model2 = genAI.getGenerativeModel({ model: "gemini-pro" });
        const result2 = await model2.generateContent("Hello");
        console.log('✅ gemini-pro worked!');

    } catch (error) {
        console.error('❌ Error details:', error);
        if (error.response) {
            console.error('Response status:', error.response.status);
            console.error('Response data:', error.response.data);
        }
    }
};

listModels();
