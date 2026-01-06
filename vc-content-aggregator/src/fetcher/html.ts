import axios from 'axios';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { Article, Source } from '../types';

export class HtmlFetcher {
  private model: any;

  constructor(apiKey: string) {
    const genAI = new GoogleGenerativeAI(apiKey);
    // Reverting to 1.5-flash
    this.model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
  }

  async fetch(source: Source): Promise<Article[]> {
    try {
      console.log(`Fetching ${source.url}...`);
      const { data } = await axios.get(source.url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
        }
      });

      // Basic cleanup to reduce token count
      const cleanHtml = this.cleanupHtml(data);
      console.log(`Length of HTML after cleanup: ${cleanHtml.length}`);

      // gemini-pro context is 32k tokens (approx 120kb chars). We'll limit to 30k chars to be safe/fast.
      const truncatedHtml = cleanHtml.slice(0, 30000);

      const prompt = `
        You are an expert web scraper. Analyze the following HTML content from URL: ${source.url}
        Identify the main list of articles or blog posts displayed on this page.
        Ignore navigation links, footers, and sidebars. Focus on the main feed.
        
        Return a JSON array of objects, where each object has:
        - "title": The title of the article
        - "link": The absolute URL of the article
        - "date": The publication date if found (otherwise leave empty string)
        - "snippet": A brief summary or excerpt if found

        HTML Content:
        ${truncatedHtml}

        RETURN ONLY RAW JSON. NO MARKDOWN. NO CODE BLOCKS.
      `;

      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      let text = response.text().trim();

      // Cleanup markdown code blocks if Gemini ignores instructions
      text = text.replace(/```json/g, '').replace(/```/g, '').trim();

      let articles: Article[] = [];
      try {
        articles = JSON.parse(text);
        if (!Array.isArray(articles)) {
          console.warn("Gemini returned JSON but not an array:", articles);
          return [];
        }
      } catch (e) {
        console.error("Failed to parse JSON from Gemini:", text);
        return [];
      }

      // Post-processing: Ensure links are absolute and attach source name
      return articles.map(a => {
        let link = a.link;
        if (link && !link.startsWith('http')) {
          try {
            const baseUrl = new URL(source.url);
            link = new URL(link, baseUrl.origin).toString();
          } catch (e) {
            // If source.url is invalid, leave link as is
          }
        }
        return {
          ...a,
          link,
          sourceName: source.name
        };
      });

    } catch (error) {
      console.error(`Error fetching HTML for ${source.name}:`, error);
      console.log("⚠️ DRY RUN: Falling back to MOCK data for", source.name);

      // Mock data for demonstration
      return [
        {
          title: `Mock Article 1 from ${source.name}`,
          link: `${source.url}/mock-article-1`,
          date: new Date().toISOString(),
          snippet: "This is a mock snippet generated because the AI API failed.",
          sourceName: source.name
        },
        {
          title: `Mock Article 2 from ${source.name}`,
          link: `${source.url}/mock-article-2`,
          date: new Date().toISOString(),
          snippet: "Another mock snippet for testing the pipeline.",
          sourceName: source.name
        }
      ];
    }
  }

  private cleanupHtml(html: string): string {
    // Remove script and style tags using regex for simple cleanup without cheerio overhead
    return html
      .replace(/<script\b[^>]*>([\s\S]*?)<\/script>/gm, "")
      .replace(/<style\b[^>]*>([\s\S]*?)<\/style>/gm, "")
      .replace(/<!--[\s\S]*?-->/g, "")
      .replace(/\s+/g, " ");
  }
}
