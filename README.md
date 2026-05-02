# 🤖 PDF AI Agent

> AI-powered PDF extraction tool that instantly extracts **text** and **images** from any PDF file with a premium, modern UI.

![Architecture](https://img.shields.io/badge/Architecture-Microservices-blueviolet?style=for-the-badge)
![React](https://img.shields.io/badge/Frontend-React_19-61DAFB?style=for-the-badge&logo=react)
![Node.js](https://img.shields.io/badge/Backend-Node.js-339933?style=for-the-badge&logo=node.js)
![FastAPI](https://img.shields.io/badge/AI_Service-FastAPI-009688?style=for-the-badge&logo=fastapi)

---

## 📋 Table of Contents

- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Architecture](#-architecture)
- [Prerequisites](#-prerequisites)
- [Installation](#-installation)
- [Running the Project](#-running-the-project)
- [API Endpoints](#-api-endpoints)
- [Project Structure](#-project-structure)
- [Deployment](#-deployment)

---

## ✨ Features

- 📄 **PDF Text Extraction** — Extracts text from every page with character count
- 🖼️ **Image Extraction** — Pulls all embedded images with metadata (dimensions, format, size)
- 🎯 **Drag & Drop Upload** — Simply drag your PDF onto the upload zone
- 📊 **Stats Dashboard** — See pages, characters, images at a glance
- 📝 **Copy Text** — Copy per-page or all text with one click
- ⬇️ **Download Images** — Download extracted images individually
- 🔍 **Image Lightbox** — Click any image to view full-size
- 🌙 **Premium Dark UI** — Glassmorphism design with smooth animations
- 📱 **Fully Responsive** — Works on desktop, tablet, and mobile

---

## 🛠️ Tech Stack

### Frontend (`/client`)
| Technology | Purpose |
|---|---|
| **React 19** | UI library |
| **TypeScript** | Type safety |
| **Vite** | Build tool & dev server |
| **CSS3** | Custom design system (glassmorphism, animations) |
| **Google Fonts (Inter)** | Premium typography |

### Backend (`/server`)
| Technology | Purpose |
|---|---|
| **Node.js** | Runtime |
| **Express.js** | HTTP server & routing |
| **Multer** | File upload handling |
| **Axios** | HTTP client to AI service |
| **CORS** | Cross-origin resource sharing |

### AI Service (`/ai-service`)
| Technology | Purpose |
|---|---|
| **Python 3.8+** | Runtime |
| **FastAPI** | High-performance API framework |
| **Uvicorn** | ASGI server |
| **PyMuPDF (fitz)** | PDF parsing, text & image extraction |
| **Pillow** | Image processing |

---

## 🏗️ Architecture

```
┌────────────────┐     ┌────────────────┐     ┌────────────────────┐
│                │     │                │     │                    │
│  React Client  │────▶│  Express.js    │────▶│  FastAPI (Python)  │
│  (Port 3000)   │     │  (Port 6000)   │     │  (Port 8000)       │
│                │◀────│                │◀────│                    │
└────────────────┘     └────────────────┘     └────────────────────┘
     Frontend              Backend               AI Service

  • Upload PDF         • Receives file        • Parses PDF with PyMuPDF
  • Display results    • Forwards to AI       • Extracts text per page
  • Copy/Download      • Returns response     • Extracts images as base64
```

**Flow:**
1. User uploads a PDF via the React frontend
2. Frontend sends the file to the Express backend (`POST /api/pdf/upload`)
3. Backend saves the file temporarily and forwards it to the Python AI service
4. AI service extracts text (page-by-page) and images (as base64 data URIs)
5. Response flows back through the chain to the frontend
6. Frontend displays the results in a beautiful, interactive UI

---

## 📦 Prerequisites

Make sure you have these installed:

- **Node.js** v18+ — [Download](https://nodejs.org/)
- **Python** 3.8+ — [Download](https://python.org/)
- **pip** (comes with Python)
- **npm** (comes with Node.js)

---

## 🚀 Installation

### 1. Clone the repository
```bash
git clone <your-repo-url>
cd AIAgent
```

### 2. Install Frontend dependencies
```bash
cd client
npm install
```

### 3. Install Backend dependencies
```bash
cd ../server
npm install
```

### 4. Install AI Service dependencies
```bash
cd ../ai-service
pip install -r requirements.txt
```

---

## ▶️ Running the Project

You need **3 terminals** running simultaneously:

### Terminal 1 — AI Service (Python)
```bash
cd ai-service
python run.py
```
> ✅ Runs on **http://localhost:8000**

### Terminal 2 — Backend Server (Node.js)
```bash
cd server
node app.js
```
> ✅ Runs on **http://localhost:6000**

### Terminal 3 — Frontend (React)
```bash
cd client
npm run dev
```
> ✅ Runs on **http://localhost:3000**

### Open in Browser
Navigate to **http://localhost:3000** and start uploading PDFs! 🎉

---

## 📡 API Endpoints

### Express Backend (Port 6000)

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/health` | Health check |
| `POST` | `/api/pdf/upload` | Upload PDF for extraction |

### FastAPI AI Service (Port 8000)

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/` | Health check |
| `POST` | `/process-pdf` | Process PDF and extract content |

### Response Format (POST `/api/pdf/upload`)
```json
{
  "filename": "document.pdf",
  "total_pages": 5,
  "total_images": 3,
  "total_characters": 12450,
  "pages": [
    {
      "page": 1,
      "text": "Extracted text content...",
      "char_count": 2500
    }
  ],
  "images": [
    {
      "id": "page1_img1",
      "page": 1,
      "width": 800,
      "height": 600,
      "format": "png",
      "size_bytes": 45000,
      "data_uri": "data:image/png;base64,..."
    }
  ]
}
```

---

## 📁 Project Structure

```
AIAgent/
├── client/                     # React Frontend
│   ├── index.html              # Entry HTML with Google Fonts
│   ├── package.json            # Frontend dependencies
│   ├── vite.config.ts          # Vite config with API proxy
│   └── src/
│       ├── main.tsx            # React entry point
│       ├── App.tsx             # Main application component
│       ├── App.css             # Component styles
│       └── index.css           # Design system & global styles
│
├── server/                     # Express Backend
│   ├── app.js                  # Express server setup
│   ├── package.json            # Backend dependencies
│   ├── routes/
│   │   └── pdfRoutes.js        # PDF upload route
│   ├── controller/
│   │   └── pdfController.js    # Upload handler & AI forwarding
│   └── middleware/
│       └── uploadMiddleware.js  # Multer file upload config
│
├── ai-service/                 # Python AI Service
│   ├── run.py                  # Uvicorn launcher
│   ├── requirements.txt        # Python dependencies
│   └── app/
│       ├── main.py             # FastAPI application
│       └── services/
│           └── pdf_extractor.py # PDF text & image extraction
│
└── README.md                   # This file
```

---

## 🌐 Deployment

### Option 1: Deploy with Docker (Recommended)

Create a `docker-compose.yml` in the root:

```yaml
version: '3.8'

services:
  ai-service:
    build: ./ai-service
    ports:
      - "8000:8000"
    restart: always

  server:
    build: ./server
    ports:
      - "6000:6000"
    depends_on:
      - ai-service
    environment:
      - AI_SERVICE_URL=http://ai-service:8000
    restart: always

  client:
    build: ./client
    ports:
      - "80:80"
    depends_on:
      - server
    restart: always
```

Then add a `Dockerfile` to each service:

**`ai-service/Dockerfile`**
```dockerfile
FROM python:3.11-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
```

**`server/Dockerfile`**
```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --production
COPY . .
CMD ["node", "app.js"]
```

**`client/Dockerfile`**
```dockerfile
FROM node:20-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
```

Run everything:
```bash
docker-compose up --build -d
```

---

### Option 2: Deploy to Cloud Platforms

| Service | Platform | Guide |
|---------|----------|-------|
| **Frontend** | Vercel / Netlify | Connect GitHub repo, set build command to `npm run build` |
| **Backend** | Railway / Render | Deploy Node.js service, set port to `6000` |
| **AI Service** | Railway / Render | Deploy Python service, set start command to `uvicorn app.main:app --host 0.0.0.0 --port 8000` |

> ⚠️ **Important:** Update the API URLs in the frontend and backend to point to the deployed service URLs instead of `localhost`.

---

### Option 3: Deploy to a VPS (DigitalOcean, AWS EC2, etc.)

1. SSH into your server
2. Install Node.js, Python, and Nginx
3. Clone the repo
4. Install all dependencies
5. Use **PM2** to run the Node.js server and **systemd** to run the Python service
6. Configure **Nginx** as a reverse proxy:

```nginx
server {
    listen 80;
    server_name yourdomain.com;

    # Frontend
    location / {
        root /var/www/pdf-agent/client/dist;
        try_files $uri $uri/ /index.html;
    }

    # Backend API
    location /api/ {
        proxy_pass http://localhost:6000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

---

## 📄 License

MIT License — feel free to use this project for any purpose.

---

<p align="center">
  Made with ❤️ by <strong>AI Agent Team</strong>
</p>
