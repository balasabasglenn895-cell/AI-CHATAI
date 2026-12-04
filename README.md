# ChatAI Student Assistant

A professional dark-blue student chatbot powered by Gemini with Google Search grounding.

## Requirements
- Node.js 20+ (Node.js 22 LTS is recommended)
- A Gemini API key from Google AI Studio: https://aistudio.google.com/app/apikey
- Internet connection

## Setup
1. Extract the ZIP file.
2. Open a terminal in the extracted `chatai_student_assistant` folder.
3. Install dependencies:
   ```bash
   npm install
   ```
4. Create a file named `.env` in the project folder. Copy the contents of `.env.example` into it and replace `PASTE_YOUR_GEMINI_API_KEY_HERE` with your API key.
5. Start the app:
   ```bash
   npm start
   ```
6. Open http://localhost:3000 in your browser.

## Important security notes
- Keep your real API key only in `.env` on the server. Never paste it into `index.html`, publish it, or commit `.env` to GitHub.
- The included `.gitignore` excludes `.env`.
- For public deployment, use a trusted Node.js host, set `GEMINI_API_KEY` as a server-side environment secret, enable HTTPS, and configure usage limits and monitoring.
- Gemini API usage may be subject to quotas, availability, and charges. Check current terms and pricing in Google AI Studio.
- Google Search grounding is enabled for each request. When Google provides grounding sources, the interface displays source links below the answer.
- This is not a Google Classroom integration. It connects Gemini to Google Search for public web information.

## Files
- `public/index.html` — chatbot interface
- `server.js` — secure server-side Gemini API connection
- `.env.example` — environment variable template
- `package.json` — project dependencies and commands
