# Samjho

A simple document explainer. Paste a bill, notice, letter, or form and get a plain-language summary in English, Urdu, or Pashto.

## Setup

1. Copy `.env.example` to `.env` and add an OpenAI API key:

```
OPENAI_API_KEY=sk-your-key-here
```

Any OpenAI-compatible API works. Optional:

```
OPENAI_MODEL=gpt-4o-mini
OPENAI_BASE_URL=https://api.openai.com/v1
PORT=3001
```

2. Install dependencies:

```
npm install
npm install --prefix server
npm install --prefix client
```

3. Run the app:

```
npm run dev
```

Open [http://localhost:5173](http://localhost:5173). The Vite app proxies `/api` to the Express server on port 3001. The API key never leaves the server.
