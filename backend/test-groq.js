require('dotenv').config({ path: '../.env' });
const { generateHealthResponse } = require('./services/aiService');

const testGroq = async () => {
    const context = {
        userName: 'Test User',
        medications: [{ name: 'Aspirin', dosage: '100mg', frequency: 'Daily' }],
        healthLogs: [],
        appointments: []
    };

    console.log('🧪 Testing Groq AI Service...');
    const response = await generateHealthResponse(context, 'Can I take Tylenol with Aspirin?');
    console.log('\n✅ Response:\n', response);
};

testGroq();
