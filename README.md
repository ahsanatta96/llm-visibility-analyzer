# LLM Visibility Analyzer

A small **Next.js** app that scrapes a URL, generates buyer-journey prompts, queries **OpenAI** and **Google Gemini**, then scores how often your brand shows up in those answers-plus citations, competitor mentions, and simple recommendations.

I built this as a **learning project** to practice App Router API routes, structured LLM calls, and parsing model outputs into a dashboard. Contributions, issues, and PRs are welcome if you want to experiment alongside.

## Features

- **Website analysis**: Cheerio-based scraping with a short summary, inferred brand name, and domain
- **Prompt generation**: Five staged prompts (awareness → solution), without baking the brand name into the questions
- **Multi-LLM runs**: Parallel calls to ChatGPT (**gpt-4o-mini**) and Gemini (**gemini-2.5-flash**)
- **Visibility scoring**: Share of prompts where your brand (or domain) appears in the raw answer
- **Brand and citation tables**: Other brands mentioned and URL-like citations normalized to domains
- **Charts**: Market-style breakdown and LLM comparison (Recharts)
- **Recommendations**: Lightweight, rule-based suggestions from citations + score

## Tech stack

| Layer        | Technology                                                   |
| ------------ | ------------------------------------------------------------ |
| **App**      | Next.js 14 (App Router) + TypeScript                         |
| **UI**       | Tailwind CSS, shadcn-style primitives under `components/ui/` |
| **Charts**   | Recharts                                                     |
| **APIs**     | Route handlers in `app/api/**/route.ts`                      |
| **Scraping** | Cheerio                                                      |
| **OpenAI**   | `openai` SDK                                                 |
| **Gemini**   | `@google/generative-ai`                                      |

## Getting started

### Prerequisites

- **Node.js 18+**
- **npm** (or any compatible package manager)

### Install and run

1. Clone the repo and open the project directory (folder name matches however you cloned it):

   ```bash
   git clone https://github.com/<your-username>/<your-repo>.git
   cd <your-repo>
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Create **`.env.local`** in the project root (never commit this file):

   ```env
   OPENAI_API_KEY=sk-...
   GEMINI_API_KEY=...
   ```

   Values containing `placeholder` are treated as **not configured**.

4. Start the dev server:

   ```bash
   npm run dev
   ```

5. Open the tool: [http://localhost:3000/free-tools/llm-analysis](http://localhost:3000/free-tools/llm-analysis)

### Scripts

| Command             | Purpose                               |
| ------------------- | ------------------------------------- |
| `npm run dev`       | Dev server                            |
| `npm run dev:clean` | Remove `.next` then dev server        |
| `npm run build`     | Production build                      |
| `npm run start`     | Run production server (after `build`) |
| `npm run lint`      | ESLint via Next.js                    |

## Environment variables and LLM usage

**You need at least one valid provider key** for the full flow (scrape → generate prompts → analyze). Scraping alone does not call LLMs.

| Step                                                        | Behavior                                                                                                                                                                                                                                                                                                                                                     |
| ----------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Generate prompts** (`/api/llm-analysis/generate-prompts`) | If **`OPENAI_API_KEY`** is set (and not a placeholder), prompts are created with **OpenAI**. Otherwise, if **`GEMINI_API_KEY`** is set, prompts use **Gemini**. If **neither** is configured, the route returns **500** with a clear error.                                                                                                                  |
| **Analyze** (`/api/llm-analysis/analyze`)                   | Each configured model is queried in **parallel** (`Promise.all`). A missing key does **not** block the other: the skipped model gets stub results (`rawResponse` explains the skip) and **`visibilityScore` 0** for that side. The **`overallScore`** is the **average of configured models only**. If **both** keys are missing, the route returns **500**. |

The analyze response also includes **`llmsUsed`** and **`llmsSkipped`** so the UI (or API clients) can see which providers actually ran.

**Costs and limits**: This project issues **one chat completion per prompt per model** during analysis (plus one call for prompt generation). Watch usage in your OpenAI / Google AI dashboards; rate limits and quotas surface as **429** or error messages where handled.

## Project structure

```
/
├── app/
│   ├── free-tools/llm-analysis/page.tsx   # Main UI
│   └── api/llm-analysis/
│       ├── scrape/route.ts
│       ├── generate-prompts/route.ts
│       └── analyze/route.ts
├── components/
│   ├── ui/                    # Badge, card, input, progress, table, tabs
│   └── *.tsx                  # Feature components (dashboard, charts, tables)
├── lib/
│   ├── scraper.ts
│   ├── promptGenerator.ts
│   ├── openaiAnalyzer.ts
│   ├── geminiAnalyzer.ts
│   ├── parser.ts
│   └── recommendations.ts
├── types/analysis.ts
├── .env.local                 # Local secrets (gitignored)
└── package.json
```

## API reference

### `POST /api/llm-analysis/scrape`

**Body:** `{ "url": "https://example.com" }`

**Success:** `{ "summary", "brandName", "domain" }`

**Errors:** Invalid URL (**400**), fetch/timeout/blocking (**502**), other failures (**500**).

---

### `POST /api/llm-analysis/generate-prompts`

**Body:** `{ "summary": "...", "brandName": "..." }`

**Success:**

```json
{
  "prompts": [
    { "stage": "awareness", "prompt": "..." },
    { "stage": "consideration", "prompt": "..." },
    { "stage": "decision", "prompt": "..." },
    { "stage": "problem", "prompt": "..." },
    { "stage": "solution", "prompt": "..." }
  ],
  "provider": "openai"
}
```

`provider` is `"openai"` or `"gemini"` depending on which path generated the prompts.

---

### `POST /api/llm-analysis/analyze`

**Body:**

```json
{
  "prompts": [ ... ],
  "brandName": "Example",
  "domain": "example.com",
  "url": "https://example.com",
  "promptProvider": "openai"
}
```

`promptProvider` is optional but recommended; it mirrors `provider` from generate-prompts and is stored on the result as `promptGeneratorUsed`.

**Success (shape):** Full analysis payload including `overallScore`, `openai`, `gemini`, `llmsUsed`, `llmsSkipped`, `promptGeneratorUsed`, `analysisDurationMs`, `recommendations`, `analyzedAt`.

---

## Visibility score

Per model:

```text
visibilityScore = round((promptsWhereBrandMentioned / totalPrompts) × 100)
```

`overallScore` averages that value across **only** the models that had a configured API key.

## Error handling

- **Validation**: Missing or bad inputs return **400** with an `error` string.
- **Scraping**: Timeouts and hard-to-reach sites often return **502** with a human-readable message.
- **Rate limits / quota**: **429** when the message indicates rate limiting.
- **Missing keys**: **500** when no provider is available for prompt generation, or when **both** analyze keys are missing.

## Contributing

1. Fork the repo and create a branch for your change.
2. Run `npm run lint` before opening a PR.
3. Keep API keys out of git; use `.env.local` only.

Ideas that fit the project: safer scraping (robots, user-agent), caching, tests for `parser.ts`, or clearer empty states when one LLM is skipped.

## Security

- Do **not** commit `.env.local` or real API keys.
- This app runs server-side fetches to third-party sites and LLM APIs; deploy only in environments where you accept that outbound traffic profile.

## License

MIT
