# VC Content Aggregator

A Node.js application designed to aggregate Venture Capital (VC) news and industry reports, categorize them using AI (Google Gemini), and organize them into Google Sheets for consumption by NotebookLM.

## 🚀 Capabilities

### 1. Multi-Source Ingestion
- **RSS Feeds**: Automatically fetches and parses standard RSS feeds from configured sources.
- **AI-Powered HTML Scraping**: Uses **Gemini** to intelligently extract article metadata (Title, Link, Date, Snippet) from raw HTML pages, bypassing brittle CSS selectors.

### 2. Intelligent Categorization
- **AI Classification**: Leverages **Google Gemini** to analyze article titles and snippets and assign them to specific categories:
  - Enterprise AI
  - Fintech
  - Consumer AI
  - Voice AI
  - Video AI
  - Robotics / Physical AI
  - Manufacturing & Industrial Automation
  - Healthcare
  - Education
  - Core Industries

### 3. Dynamic Google Sheets Integration
- **Auto-Provisioning**: Automatically creates **new Google Sheet files** for new categories (e.g., `VC_Aggregator_Fintech`).
- **Data Organization**: Appends categorized articles as rows with metadata for easy tracking.
- **NotebookLM Ready**: Structured specifically to serve as clean data sources for Google NotebookLM.

### 4. Robust handling
- **Mock/Dry-Run Support**: Includes fallback logic to mock API responses if quotas are exceeded or regional locks are encountered, ensuring development continuity.
- **Configurable**: Simple JSON-based configuration to add or remove source websites.

## 🛠️ Tech Stack
- **Language**: TypeScript / Node.js
- **AI Model**: Google Gemini (Pro / Flash)
- **APIs**: Google Sheets API, Google Drive API
- **Tools**: `axios`, `rss-parser`, `googleapis`

## 📦 Setup & Usage
1.  **Clone the repo**.
2.  Install dependencies: `npm install`
3.  Configure `.env` with `GEMINI_API_KEY` and path to `GOOGLE_APPLICATION_CREDENTIALS`.
4.  Run: `npx ts-node src/index.ts`
