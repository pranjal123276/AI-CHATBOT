# AI-CHATBOT

A responsive MERN chatbot with persistent MongoDB conversations and server-side Google Gemini generation. The Gemini key stays in the backend environment.

## Stack and structure

- React, Vite, Axios, Lucide React, CSS
- Express, Mongoose, `@google/genai`, dotenv, CORS
- `frontend/src/components` contains the sidebar, header, chat, input, message bubbles, and typing indicator.
- `backend` contains the API, database model/configuration, controller, and Gemini service.

## Setup

Install Node.js 20+ and run `npm install`, `npm --prefix backend install`, and `npm --prefix frontend install` from the project root. Copy `backend/.env.example` to `backend/.env`; configure `MONGODB_URI`, `GEMINI_API_KEY`, and optionally `GEMINI_MODEL`. Copy `frontend/.env.example` to `frontend/.env` if the API is not at `http://localhost:5000`.

Create a Gemini API key in [Google AI Studio](https://aistudio.google.com/app/apikey). Keep it only in `backend/.env`. The default model is `gemini-3.8-flash`; change `GEMINI_MODEL` to another model enabled for your API key if needed. For MongoDB, use a local server such as `mongodb://127.0.0.1:27017/ai-chatbot` or a MongoDB Atlas connection string. The backend exits with a clear message if MongoDB cannot connect.

## Run

Start MongoDB, then run `npm run dev` from the root to start the API on port 5000 and Vite on port 5173. Alternatively use `npm run dev:server` and `npm run dev:client` in separate terminals. Build the production frontend with `npm run build`; start the backend with `npm start`.

## API

- `POST /api/chat` — `{ "message": "...", "conversationId": "optional Mongo ID" }`; creates or continues a chat and returns the saved conversation and Gemini response.
- `GET /api/chat/history` — recent conversation summaries.
- `GET /api/chat/:id` — a conversation and its messages.
- `DELETE /api/chat/:id` — delete a conversation.
- `GET /api/health` — API health and Mongo configuration status.

Conversation context uses up to the most recent 20 saved messages. Messages are committed after Gemini responds, so generation failures do not create partial persisted turns.
