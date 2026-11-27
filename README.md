# Gap-Finder-AI

A Next.js application that implements the **GapFinder AI** hackathon project:

- Upload syllabus, notes, and past papers (PDF/text)
- Build a topic map and vector store using the Groq API
- Generate a diagnostic quiz grounded in the uploaded material
- Evaluate answers, produce a gap report, and create a personalized revision plan
- Chat‑assistant that explains topics **only** from the uploaded material
- Simple progress dashboard and demo login

## Getting Started

```bash
# Clone the repository (or copy this folder if you already have it)
git clone https://github.com/AbhienayaSri9509/Gap-Finder-AI.git
cd Gap-Finder-AI

# Install dependencies
npm install

# Add your Groq API key (you can also set it in Vercel env vars)
cp .env.example .env.local
# edit .env.local and set GROQ_API_KEY=your_key

# Run locally
npm run dev
```

## Deploy to Vercel

1. Push the repository to GitHub (see *Git commands* below).
2. Import the repo in Vercel → **Create Project**.
3. Add the environment variable `GROQ_API_KEY` in the Vercel dashboard.
4. Deploy – Vercel will automatically build and host the app.

## Git commands (run once you are ready to push)

```bash
echo "# Gap-Finder-AI" >> README.md
git init
git add .
git commit -m "first commit"
git branch -M main
git remote add origin https://github.com/AbhienayaSri9509/Gap-Finder-AI.git
git push -u origin main
```

## Project Structure

```
Gap-Finder-AI/
├─ .env.example          # Example env file (GROQ_API_KEY)
├─ .gitignore
├─ README.md
├─ package.json
├─ next.config.js
├─ lib/
│   └─ rag.ts            # RAG helper functions (vector store, retrieval)
├─ pages/
│   ├─ api/
│   │   └─ chat.ts       # API route that calls Groq and returns response
│   └─ index.tsx         # Main UI (upload, quiz, dashboard)
└─ components/
    ├─ Upload.tsx        # File upload component
    ├─ Quiz.tsx          # Quiz flow component
    └─ Dashboard.tsx     # Progress view
```

## Deployed link: 
https://gap-finder-ai-l934.vercel.app/


## License

MIT – feel free to adapt for the hackathon.


