import { google } from 'googleapis';
import { Article } from '../types';
import fs from 'fs';
import path from 'path';

export class SheetService {
    private sheets: any;
    private mapFilePath: string;
    private sheetsMap: Record<string, string>;

    constructor(authJson: any, mapFilePath: string) {
        const auth = new google.auth.GoogleAuth({
            credentials: authJson,
            scopes: ['https://www.googleapis.com/auth/spreadsheets', 'https://www.googleapis.com/auth/drive.file'],
        });

        this.sheets = google.sheets({ version: 'v4', auth });
        this.mapFilePath = mapFilePath;

        // Ensure directory exists
        const dir = path.dirname(mapFilePath);
        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir, { recursive: true });
        }

        // Load map
        if (fs.existsSync(mapFilePath)) {
            this.sheetsMap = JSON.parse(fs.readFileSync(mapFilePath, 'utf8'));
        } else {
            this.sheetsMap = {};
        }
    }

    async addRows(articles: Article[]) {
        // Group articles by category
        const grouped: Record<string, Article[]> = {};
        articles.forEach(a => {
            const cat = a.category || 'Uncategorized';
            if (!grouped[cat]) grouped[cat] = [];
            grouped[cat].push(a);
        });

        for (const [category, catArticles] of Object.entries(grouped)) {
            try {
                const spreadsheetId = await this.getOrCreateSheetId(category);

                const values = catArticles.map(a => [
                    a.date || new Date().toISOString().split('T')[0],
                    a.title,
                    a.link,
                    a.sourceName,
                    a.snippet || ''
                ]);

                await this.sheets.spreadsheets.values.append({
                    spreadsheetId: spreadsheetId,
                    range: 'Sheet1!A:E', // Default sheet name is usually Sheet1
                    valueInputOption: 'USER_ENTERED',
                    requestBody: {
                        values: values
                    }
                });
                console.log(`Added ${values.length} rows to sheet for "${category}" (ID: ${spreadsheetId})`);
            } catch (error) {
                console.error(`Failed to add rows for category ${category}`, error);
            }
        }
    }

    private async getOrCreateSheetId(category: string): Promise<string> {
        if (this.sheetsMap[category]) {
            return this.sheetsMap[category];
        }

        console.log(`Creating new sheet for category: ${category}...`);

        const resource = {
            properties: {
                title: `VC_Aggregator_${category.replace(/\s+/g, '_')}`,
            },
        };

        const response = await this.sheets.spreadsheets.create({
            requestBody: resource,
            fields: 'spreadsheetId',
        });

        const spreadsheetId = response.data.spreadsheetId;

        // Initialize headers
        await this.sheets.spreadsheets.values.update({
            spreadsheetId: spreadsheetId,
            range: 'Sheet1!A1:E1',
            valueInputOption: 'USER_ENTERED',
            requestBody: {
                values: [['Date', 'Title', 'Link', 'Source', 'Snippet']]
            }
        });

        // Update Map
        this.sheetsMap[category] = spreadsheetId;
        fs.writeFileSync(this.mapFilePath, JSON.stringify(this.sheetsMap, null, 2));
        console.log(`Created sheet for ${category}: ${spreadsheetId}`);

        return spreadsheetId;
    }
}
