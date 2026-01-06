
const { GoogleGenerativeAI } = require("@google/generative-ai");
require('dotenv').config();

async function listModels() {
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    try {
        // There isn't a direct listModels on the high level client easily accessible in all versions, 
        // but let's try a simple generation to see the exact error or if 'gemini-pro' works.
        const model = genAI.getGenerativeModel({ model: "gemini-pro" });
        const result = await model.generateContent("Hello");
        console.log("Gemini Pro Works:", result.response.text());
    } catch (e) {
        console.error("Gemini Pro Failed:", e.message);
    }

    try {
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
        const result = await model.generateContent("Hello");
        console.log("Gemini 1.5 Flash Works:", result.response.text());
    } catch (e) {
        console.error("Gemini 1.5 Flash Failed:", e.message);
    }
}

listModels();
