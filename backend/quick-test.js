require('dotenv').config({ path: '../.env' });
const { generateHealthResponse } = require('./services/aiService');

const testAI = async () => {
    const context = {
        userName: 'Test User',
        medications: [],
        healthLogs: [],
        appointments: []
    };
    console.log('🧪 Testing Self-Healing AI Service...');
    try {
        const response = await generateHealthResponse(context, 'Hi');
        console.log('✅ Response:', response);
    } catch (e) {
        console.error('❌ Failed:', e);
    }
};
testAI();
