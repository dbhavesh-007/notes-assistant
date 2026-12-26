# Notes Assistant

Paste your study notes, ask a question, and get a short answer written from your own notes, with the matching passages shown as sources.

![Screenshot](Screenshot.png)

## How it works

This project uses retrieval-augmented generation (RAG):

1. **Chunking:** your notes are split into paragraph-based chunks of about 400 characters.
2. **Retrieval:** a question is matched against the chunks using keyword scoring. Common words are ignored, matching words are counted, and weak matches are dropped.
3. **Generation:** the best chunks and the question are sent to an LLM, which is told to answer only from those notes and to say so when the notes do not contain the answer.
4. **Fallback:** if the AI service fails or is rate limited, the app still shows the matching notes.

If nothing in the notes matches the question, the app says so without calling the AI at all.

## Tech stack

Node.js, Express, HTML, CSS, JavaScript, and the Groq API (free tier) for the language model.

## Run it locally

You need Node.js 18 or newer and a free API key from https://console.groq.com/keys

1. Clone the project and install packages:

   ```bash
   git clone https://github.com/dbhavesh-007/notes-assistant.git
   cd notes-assistant
   npm install
   ```

2. Create a `.env` file in the project folder:

   ```
   GROQ_API_KEY="your_groq_api_key"
   GROQ_MODEL="openai/gpt-oss-20b"
   ```

   Free-tier models change over time. If you see a "model not found" error, pick a current model from https://console.groq.com/docs/models and update `GROQ_MODEL`.

3. Start the server:

   ```bash
   node server.js
   ```

4. Open http://localhost:3000, paste your notes with a title, click **Add notes**, then ask a question.

## API endpoints

| Method | Path | Purpose |
|---|---|---|
| POST | `/notes` | Add notes (`title`, `text`) and split them into chunks |
| GET | `/notes` | List the stored chunks |
| POST | `/ask` | Ask a question (`question`) and get an answer plus source chunks |
| GET | `/health` | Check that the server is running |

## Known limitations

-  Notes are saved to a local `data.json` file, so they survive restarts. This suits one user on one machine; a multi-user version would need a database.
- Retrieval matches exact words, so "deadlocks" may not match "deadlock".
- The free AI tier has rate limits, and prompts sent to free services may be logged, so avoid private notes.

## Planned improvements

- Move notes from a JSON file to a database
- Word-stem matching and embedding-based search for better retrieval
- Upload PDFs instead of pasting text
- Automated tests and a Dockerfile
