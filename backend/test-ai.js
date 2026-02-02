require('dotenv').config({ path: '../.env' });
const { generateHealthResponse } = require('./services/aiService');

const testAI = async () => {
    console.log('🔑 API Key present:', !!process.env.GEMINI_API_KEY);
    console.log('🔑 API Key length:', process.env.GEMINI_API_KEY ? process.env.GEMINI_API_KEY.length : 0);

    const context = {
        userName: 'Test User',
        age: 30,
        medications: [{ name: 'Ibuprofen', dosage: '200mg', frequency: 'As needed' }],
        healthLogs: [],
        appointments: []
    };

    console.log('🤖 Sending request to Gemini...');
    try {
        const response = await generateHealthResponse(context, 'Can I take Tylenol with Ibuprofen?');
        console.log('✅ Response received:');
        console.log(response);
    } catch (error) {
        console.error('❌ Error testing AI:', error);
    }
};

testAI();
