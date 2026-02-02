const Groq = require('groq-sdk');

// Initialize Groq API
const getGroq = () => {
    if (!process.env.GROQ_API_KEY) {
        console.error('❌ GROQ_API_KEY is missing in environment variables');
        return null;
    }
    return new Groq({ apiKey: process.env.GROQ_API_KEY });
};

const generateHealthResponse = async (context, userQuery) => {
    try {
        const groq = getGroq();
        if (!groq) {
            return "I'm sorry, but I haven't been fully configured yet. Please ask the administrator to set up the GROQ_API_KEY.";
        }

        // Construct System Prompt
        const systemPrompt = `You are MediTrack AI, a knowledgeable and empathetic medical assistant embedded in the MediTrack+ health application.
Your goal is to help the user understand their health data, medications, and general medical concepts.

IMPORTANT DISCLAIMER: You are an AI, not a doctor. Always include a disclaimer when giving medical advice. Do not provide diagnosis or emergency medical instructions. If the user seems to be in an emergency, tell them to call emergency services immediately.

Current User Context:
- Name: ${context.userName}
- Age: ${context.age || 'Not specified'}

Active Medications:
${context.medications.length > 0
                ? context.medications.map(m => `- ${m.name} (${m.dosage}, ${m.frequency})`).join('\n')
                : 'None'}

Recent Health Vitals (Last 7 Days):
${context.healthLogs.length > 0
                ? context.healthLogs.map(l => `- ${new Date(l.logged_at).toLocaleDateString()}: BP ${l.blood_pressure_systolic}/${l.blood_pressure_diastolic}, HR ${l.heart_rate}, Temp ${l.temperature}°F`).join('\n')
                : 'No recent logs'}

Upcoming Appointments:
${context.appointments.length > 0
                ? context.appointments.map(a => `- ${new Date(a.appointment_date).toLocaleDateString()} with ${a.doctor_name} (${a.specialty})`).join('\n')
                : 'None'}`;

        console.log('🤖 Sending request to Groq...');

        const chatCompletion = await groq.chat.completions.create({
            messages: [
                {
                    role: 'system',
                    content: systemPrompt
                },
                {
                    role: 'user',
                    content: userQuery
                }
            ],
            model: 'llama-3.3-70b-versatile', // Fast and powerful model
            temperature: 0.7,
            max_tokens: 1024,
        });

        return chatCompletion.choices[0]?.message?.content || 'Sorry, I could not generate a response.';

    } catch (error) {
        console.error('❌ AI Service Error:', error.message);
        return "I'm having trouble connecting to my medical database. Please try again later.";
    }
};

module.exports = {
    generateHealthResponse
};
