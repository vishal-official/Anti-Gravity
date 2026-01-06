import { GoogleGenerativeAI } from '@google/generative-ai';
import { Article } from '../types';

export class GeminiClassifier {
    private model: any;

    constructor(apiKey: string) {
        const genAI = new GoogleGenerativeAI(apiKey);
        this.model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    }

    async categorize(article: Article): Promise<string> {
        const categories = [
            "Enterprise AI", "Fintech", "Consumer AI", "Voice AI", "Video AI",
            "Robotics or Physical AI", "Manufacturing and Industrial Automation",
            "Healthcare", "Education", "Core Industries (Agri, Logistics, Supply Chain)", "Other"
        ];

        const prompt = `
      Analyze the following article title and snippet (if available) and categorize it into EXACTLY ONE of the following categories:
      ${categories.join(", ")}

      Article Title: "${article.title}"
      Snippet: "${article.snippet || ''}"
      Source: "${article.sourceName}"

      If it doesn't fit well, use "Other".
      Return ONLY the category name.
    `;

        try {
            const result = await this.model.generateContent(prompt);
            const response = await result.response;
            let text = response.text().trim();

            // Cleanup if model returns markdown or quotes
            text = text.replace(/```/g, '').replace(/\*\*/g, '').trim();

            return categories.find(c => text.includes(c)) || "Other";

        } catch (error) {
            console.error(`Error classifying "${article.title}":`, error);
            console.log("⚠️ DRY RUN: Mocking category for", article.title);
            return "Enterprise AI"; // Default mock category
        }
    }
}

