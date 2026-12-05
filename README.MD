# RAG Chatbot

Upload a PDF or Markdown file and chat with it. The chatbot answers only from your document, and says "I don't know" if the answer isn't there.

## Tech Stack
- React, TypeScript, Vite
- Supabase (pgvector)
- Gemini API

## How It Works
1. Upload a file
2. The text is split into chunks
3. Each chunk is converted into an embedding
4. Chunks and embeddings are stored in Supabase
5. A question is converted into an embedding and the closest chunks are found
6. The chunks and question are sent to Gemini, which writes the answer

## Run Locally
1. Clone the repo
2. Run `npm install`
3. Create a `.env` file with your own keys (see names in the code)
4. Run `npm run dev`

