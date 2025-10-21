# 📧 ReachInbox Onebox

A backend service for **real-time email synchronization**, **indexing**, and **search** using **IMAP IDLE**, **Elasticsearch**, and **Node.js (TypeScript)**.

---

## 🚀 Features

✅ Real-time email sync (no polling — uses IMAP `IDLE`)  
✅ Automatic email parsing via `mailparser`  
✅ Indexing emails into Elasticsearch  
✅ Search API with filters and pagination  
✅ Multi-account support via `.env` configuration  
✅ TypeScript-based modular architecture

---

## 🏗️ Project Structure

reachinbox-onebox/
├── src/
│ ├── elastic.ts # Elasticsearch client & index setup
│ ├── imapsync.ts # IMAP email sync and IDLE listener
│ ├── index.ts # Entry point (Express + sync initialization)
│ ├── searchApi.ts # Email search endpoint using Elasticsearch
│ ├── types.ts # Type definitions and environment variable setup
│
├── .env.example # Example env file (no sensitive data)
├── docker-compose.yml # Elasticsearch service configuration
├── package.json
├── tsconfig.json
└── README.md

## ⚙️ Installation & Setup

1️⃣ Install dependencies - npm install

2️⃣ Start Elasticsearch (using Docker)

    Make sure Docker is installed, then run: docker-compose up -d

    This starts Elasticsearch at http://localhost:9200

🧠 Running the Project

Development Mode - npm run dev
Server will start on:
👉 http://localhost:3000

🧩 Tech Stack

Node.js + TypeScript

Express.js (API server)

ImapFlow (IMAP real-time sync)

Mailparser (email parsing)

Elasticsearch (email indexing & search)

Docker Compose (Elasticsearch container)

🧱 How It Works

Startup Phase

Creates Elasticsearch index (if not present)

Connects to IMAP accounts from .env

Fetches and indexes recent emails

Live Sync

Keeps IMAP connection alive with IDLE

Indexes new emails as they arrive

Provides /api/emails/search for fast querying

🧰 Useful Commands
Command -- Description
npm run dev -- Run app in development mode
npm run build-- Compile TypeScript to JS
npm start -- Run compiled JS version
docker-compose up -d -- Start Elasticsearch service
