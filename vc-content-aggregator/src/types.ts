export interface Source {
    name: string;
    url: string;
    type: 'rss' | 'html';
    selector?: string; // Optional CSS selector for HTML scraping
}

export interface Article {
    title: string;
    link: string;
    date?: string;
    snippet?: string;
    sourceName: string;
    category?: string;
}

export interface Classification {
    category: string;
    confidence: number;
}
