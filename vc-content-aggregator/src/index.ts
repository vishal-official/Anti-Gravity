import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { HtmlFetcher } from './fetcher/html';
import { RssFetcher } from './fetcher/rss';
import { GeminiClassifier } from './classifier/gemini';
import { SheetService } from './sheets/client';
import { Source, Article } from './types';

dotenv.config();

const PROCESS_LIMIT_PER_SOURCE = 5;

async function main() {
    console.log("DEBUG: Script Start - Initializing...");
    console.log("Starting VC Content Aggregator...");

    const geminiKey = process.env.GEMINI_API_KEY;
    // SPREADSHEET_ID is no longer needed, using map file
    const serviceAccountPath = process.env.GOOGLE_APPLICATION_CREDENTIALS;

    if (!geminiKey || !serviceAccountPath) {
        console.error("Missing configuration. Please check .env file.");
        process.exit(1);
    }

    // Load Service Account Json
    const serviceAccount = JSON.parse(fs.readFileSync(serviceAccountPath, 'utf8'));

    const htmlFetcher = new HtmlFetcher(geminiKey);
    const rssFetcher = new RssFetcher();
    const classifier = new GeminiClassifier(geminiKey);

    const mapFilePath = path.join(__dirname, '../data/sheets_map.json');
    const sheetService = new SheetService(serviceAccount, mapFilePath);

    // Load Sources
    const sourcesPath = path.join(__dirname, '../config/sources.json');
    const sources: Source[] = JSON.parse(fs.readFileSync(sourcesPath, 'utf8'));

    // 1. Fetch
    let allArticles: Article[] = [];

    for (const source of sources) {
        console.log(`Processing ${source.name}...`);
        let articles: Article[] = [];
        if (source.type === 'rss') {
            articles = await rssFetcher.fetch(source);
        } else {
            articles = await htmlFetcher.fetch(source);
        }

        // Naive date check could go here to filter old articles
        // For now, take top N
        allArticles = allArticles.concat(articles.slice(0, PROCESS_LIMIT_PER_SOURCE));
    }

    console.log(`Total articles found: ${allArticles.length}`);

    // 2. Classify
    console.log("Categorizing articles...");
    for (const article of allArticles) {
        const category = await classifier.categorize(article);
        article.category = category;
        console.log(`[${category}] ${article.title}`);
    }

    // 3. Push to Sheets
    console.log("Pushing to Google Sheets...");
    await sheetService.addRows(allArticles);

    console.log("Done!");
}

main().catch(console.error);
