# BriefReady

Turns a vague client request into a clear, editable project brief, without presenting guesses as facts.

**Live demo:** https://briefready-mu-tawny.vercel.app

## Features
- Findings labelled Confirmed, Unclear or Missing, with filters and a confirmation meter
- Exact-quote check: unsupported points are marked Needs review
- Code-level vague-word flags and a fixed decision checklist
- Original request beside the findings, with quote highlighting
- Editable brief and prioritised questions: copy, client message, Markdown download
- Drafts saved in the browser; light and dark mode

## How it works
Browser -> `/api/analyze` (Vercel function) -> Gemini (structured JSON) -> quote check -> vague-word flags -> decision checklist -> UI

## Tech
React, TypeScript, Vite, Vercel serverless functions, Gemini API, Vitest

## Run
`npm install`, then `npm run dev` for the interface and `npm test` for tests.
The analysis API runs on Vercel and needs the `GEMINI_API_KEY` environment variable.

## Privacy
Request text is sent to Google's Gemini API, whose free tier may use it to improve Google products. Drafts are stored in your browser; use Start over to clear them.
