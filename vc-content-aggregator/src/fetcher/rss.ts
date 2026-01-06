import Parser from 'rss-parser';
import { Article, Source } from '../types';

export class RssFetcher {
    private parser: Parser;

    constructor() {
        this.parser = new Parser();
    }

    async fetch(source: Source): Promise<Article[]> {
        try {
            const feed = await this.parser.parseURL(source.url);

            return feed.items.map(item => ({
                title: item.title || 'No Title',
                link: item.link || '',
                date: item.pubDate,
                snippet: item.contentSnippet,
                sourceName: source.name
            }));
        } catch (error) {
            console.error(`Error fetching RSS for ${source.name}:`, error);
            return [];
        }
    }
}
