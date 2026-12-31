<div align="center">

# 📦 IIOS

### Intelligent Inventory Optimization System

*A full-stack, AI-powered inventory workspace built with **Spring Boot 4**, **Spring AI (RAG + pgvector)**, **React 19**, **Tesseract OCR**, **Redis Sessions**, **Docker**, **Kubernetes**, and **Jenkins**.*

<p>
  <img src="https://img.shields.io/badge/Java-25-ED8B00?style=for-the-badge&logo=openjdk&logoColor=white" alt="Java 25" />
  <img src="https://img.shields.io/badge/Spring_Boot-4.0.5-6DB33F?style=for-the-badge&logo=springboot&logoColor=white" alt="Spring Boot 4.0.5" />
  <img src="https://img.shields.io/badge/Spring_AI-2.1.1-6DB33F?style=for-the-badge&logo=spring&logoColor=white" alt="Spring AI 2.1.1" />
  <img src="https://img.shields.io/badge/React-19.2-61DAFB?style=for-the-badge&logo=react&logoColor=111" alt="React 19" />
  <img src="https://img.shields.io/badge/Vite-8.0-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="Vite 8" />
</p>
<p>
  <img src="https://img.shields.io/badge/PostgreSQL-pgvector-4169E1?style=flat-square&logo=postgresql&logoColor=white" alt="PostgreSQL pgvector" />
  <img src="https://img.shields.io/badge/Redis-7_Sessions-DC382D?style=flat-square&logo=redis&logoColor=white" alt="Redis 7" />
  <img src="https://img.shields.io/badge/Tesseract-Tess4J_5.14-5A5A5A?style=flat-square" alt="Tesseract OCR" />
  <img src="https://img.shields.io/badge/Docker-Compose-2496ED?style=flat-square&logo=docker&logoColor=white" alt="Docker" />
  <img src="https://img.shields.io/badge/Kubernetes-HPA_%26_PDB-326CE5?style=flat-square&logo=kubernetes&logoColor=white" alt="Kubernetes" />
  <img src="https://img.shields.io/badge/Jenkins-CI%2FCD-D24939?style=flat-square&logo=jenkins&logoColor=white" alt="Jenkins" />
</p>

<p>
  <a href="#-preview">Preview</a> •
  <a href="#-features">Features</a> •
  <a href="#-architecture">Architecture</a> •
  <a href="#-rag--ai-pipeline">RAG Pipeline</a> •
  <a href="#-api-reference">API Reference</a> •
  <a href="#-quick-start">Quick Start</a> •
  <a href="#-kubernetes--cicd">Kubernetes &amp; CI/CD</a>
</p>

</div>

---

## 📸 Preview

<div align="center">
  <img src="docs/screenshots/app-ocr-ai.png" alt="IIOS OCR Import and RAG Inventory Assistant" width="100%" />
  <br />
  <sub><em>OCR Import workspace (PNG, JPG, or BMP up to 10 MB) paired with the live RAG Inventory Assistant querying stock &amp; balance data.</em></sub>
</div>

---

## ✨ Features

| Capability | What it does |
| --- | --- |
| **Isolated User Workspaces** | Multi-user inventory scoped strictly by `user.id` across products, transactions, financial stats, and vector-store RAG queries. |
| **Redis-Backed Sessions** | Spring Session + Redis 7 (`appendonly yes`), BCrypt password hashing, `HttpOnly` + `SameSite=Lax` `JSESSIONID` cookies with a 7-day timeout, and session ID rotation on login. |
| **Inventory & Ledger** | Full product management with buying price (`bp`), selling price (`sp`), category (`type1`), low-stock thresholds, and automatic `IN`/`OUT` transaction history. |
| **Real-Time Balance Stats** | Computes `startingBalance` (default `10000`), `totalSpent`, `totalEarned`, `currentBalance`, and net `profit` directly from recorded transactions. |
| **Bulk Add & Sell** | Paste multi-line whitespace-delimited entries (`name qty [bp] [sp]`) to restock or deduct inventory transactionally with per-line error reporting. |
| **OCR Stock Import** | Upload stock-sheet images (up to 10 MB) processed with **Tess4J / Tesseract OCR** (`eng`, PSM 6). Extracts, parses, merges duplicate items, and updates stock automatically. |
| **RAG AI Assistant** | Conversational assistant with sliding-window memory (last 10 turns), semantic retrieval over each user's live stock vectors in **pgvector**, injected balance metrics, and **OpenRouter** completions. |
| **Production-Ready Infra** | Multi-stage Docker builds, Nginx SPA + API reverse proxy, Docker Compose with Redis health checks, Jenkins pipeline, and Kubernetes manifests with HPA & PDB. |

---

## 🏗 Architecture

```mermaid
flowchart LR
    User["Browser / Client"] -->|"HTTP :3000 / :30080"| Nginx["Nginx + React 19 SPA"]
    Nginx -->|"Static Assets"| Dist["Vite Bundle (/usr/share/nginx/html)"]
    Nginx -->|"Reverse Proxy API Routes"| API["Spring Boot 4.0.5 API (:8080)"]

    API <-->|"Spring Session (7d TTL)"| Redis["Redis 7 (AOF)"]
    API <-->|"JPA + HNSW Vector Store"| PG["PostgreSQL + pgvector"]
    API -->|"Image Extraction (Tess4J)"| OCR["Tesseract OCR"]
    API -->|"1536-dim Embeddings"| Gemini["Google GenAI (gemini-embedding-001)"]
    API -->|"Chat Completions"| OR["OpenRouter LLM API"]
```

---

## 🧠 RAG & AI Pipeline

Every time a product is added, updated, or sold, `StockService.syncStockEmbedding(...)` replaces that product's vector in PostgreSQL (`pgvector`) using a **deterministic UUID** derived from `stock-<id>` so updates never leave stale duplicates.

```mermaid
sequenceDiagram
    actor User
    participant UI as React AiAssistant
    participant API as AiController / AiService
    participant DB as PostgreSQL (pgvector)
    participant OR as OpenRouter API

    User->>UI: Ask inventory question
    UI->>API: POST /ai/chat { message, history (last 10) }
    API->>DB: Load transactions & compute balance stats
    API->>DB: Similarity search (topK=10, filter: userId == '<id>')
    DB-->>API: Matching product vector chunks
    API->>OR: POST /api/v1/chat/completions (system prompt + history + context + query)
    OR-->>API: Generated answer
    API-->>UI: { reply, model }
```

**Vector store configuration:**
- **Embedding model:** `gemini-embedding-001` (`1536` dimensions)
- **Index type:** `HNSW`
- **Distance metric:** `COSINE_DISTANCE`
- **Schema init:** Enabled automatically (`spring.ai.vectorstore.pgvector.initialize-schema=true`)
- **Per-user isolation:** Metadata filter `userId == '<id>'`

---

## 🛠 Tech Stack

| Layer | Technologies |
| --- | --- |
| **Backend** | Java 25, Spring Boot 4.0.5, Spring Web MVC, Spring Security, Spring Data JPA, Spring Actuator |
| **AI & Vector Search** | Spring AI 2.1.1, Google GenAI Embeddings (`gemini-embedding-001`), PostgreSQL `pgvector`, OpenRouter API |
| **Session & Data** | Redis 7 (Spring Session Data Redis), PostgreSQL (runtime), H2 (dev dependency / console) |
| **OCR** | Tess4J 5.14.0, Tesseract OCR (`tesseract-ocr-eng`) |
| **Frontend** | React 19.2, Vite 8.0, custom CSS design system, Nginx Alpine |
| **DevOps & Quality** | Docker (multi-stage), Docker Compose, Kubernetes (Deployments, Services, HPA, PDB), Jenkins, SonarQube Maven plugin |

---

## 📁 Project Structure

```text
iios/
├── Backend/
│   ├── src/main/java/com/stock/stockmanagement/
│   │   ├── StockmanagementApplication.java  # Entry point & OpenRouter RestClient bean
│   │   ├── SecurityConfig.java              # BCrypt, session policy & route auth rules
│   │   ├── WebConfig.java                   # Localhost:5173 CORS configuration
│   │   ├── UserController.java              # /api/auth/{login,register,me,logout}
│   │   ├── StockController.java             # Stock, bulk ops, stats, transactions & OCR
│   │   ├── StockService.java                # Transactional stock mutations & vector sync
│   │   ├── AiController.java                # /ai/chat & /ai/status endpoints
│   │   ├── AiService.java                   # RAG retrieval, prompt assembly & OpenRouter call
│   │   ├── OcrUtil.java                     # Tesseract image extraction & line parser
│   │   ├── Stock.java / StockTransaction.java / User.java
│   │   └── *Repository.java
│   ├── src/main/resources/application.properties
│   ├── Dockerfile                           # Maven build (JDK 25) -> JRE 25 + Tesseract
│   └── pom.xml
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Landing.jsx / Auth.jsx / Header.jsx
│   │   │   ├── Products.jsx / AddProduct.jsx
│   │   │   ├── OcrUpload.jsx / Transactions.jsx
│   │   │   └── AiAssistant.jsx / Icons.jsx
│   │   ├── api.js / App.jsx / index.css / main.jsx
│   ├── nginx.conf                           # Reverse proxy for API routes + SPA fallback
│   ├── vite.config.js                       # Dev server proxy to :8080
│   ├── Dockerfile                           # Node 22 build -> Nginx Alpine
│   └── package.json
├── k8s/
│   ├── redis.yml                            # Deployment + Service (AOF + ping probes)
│   ├── backend.yml                          # Deployment + Service + HPA (1–5) + PDB
│   └── frontend.yml                         # Deployment + NodePort (:30080) + HPA (1–3)
├── docs/
│   └── screenshots/                         # README preview & CI/CD build screenshots
├── docker-compose.yml                       # Frontend, Redis & Backend orchestration
└── Jenkinsfile                              # Build images & deploy via Compose
```

---

## 📡 API Reference

All endpoints except `/api/auth/login`, `/api/auth/register`, `/api/auth/logout`, `/h2-console/**`, and `/error` require an authenticated session cookie (`JSESSIONID`).

<details open>
<summary><strong>Auth (<code>/api/auth</code>)</strong></summary>

| Method | Endpoint | Description |
| --- | --- | --- |
| `POST` | `/api/auth/register` | Create user (`username`, `password`, optional `startingBalance`) and start session |
| `POST` | `/api/auth/login` | Verify BCrypt credentials and issue rotated `JSESSIONID` session |
| `GET` | `/api/auth/me` | Return the currently authenticated user |
| `POST` | `/api/auth/logout` | Invalidate Redis session and clear `JSESSIONID` cookie |

</details>

<details open>
<summary><strong>Inventory & Bulk Operations</strong></summary>

| Method | Endpoint | Content-Type | Description |
| --- | --- | --- | --- |
| `GET` | `/products` | — | List all stock items for the current user |
| `POST` | `/addProduct` | `application/json` | Add or restock a product (`pro`, `qty`, `bp`, `sp`, `type1`, `lowStockAlert`) |
| `POST` | `/addProductBulk` | `text/plain` | Lines formatted as `<name> <qty> [bp] [sp]` |
| `POST` | `/sellProductBulk` | `text/plain` | Lines formatted as `<name> <qty>` |
| `DELETE` | `/sellpro/{id}` | — | Sell 1 unit of the specified product |
| `POST` | `/uploadStockImage` | `multipart/form-data` | Upload image (`file`, max 10 MB) for Tesseract OCR parsing & stock update |

</details>

<details>
<summary><strong>Transactions, Stats & AI</strong></summary>

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/stats/balance` | Returns `startingBalance`, `totalSpent`, `totalEarned`, `currentBalance`, and `profit` |
| `POST` | `/transaction` | Record a manual `IN` or `OUT` transaction for a product |
| `GET` | `/transactions` | List all user transactions (newest first) |
| `GET` | `/transactions/{type}` | Filter transactions by type (`IN` or `OUT`) |
| `GET` | `/transactions/stock/{stockId}` | List transactions for a specific product |
| `POST` | `/ai/chat` | Send `{ message, history }` for a RAG-grounded inventory response |
| `GET` | `/ai/status` | Returns AI assistant availability and provider metadata |

</details>

---

## ⚙️ Environment Variables

Create a `.env` file in the repository root (already gitignored) before running Compose or local dev:

| Variable | Required | Default | Purpose |
| --- | :---: | --- | --- |
| `db_src` | ✅ | — | JDBC URL (e.g. `jdbc:postgresql://<host>:<port>/<db>`) with `pgvector` enabled |
| `db_user` | ✅ | — | Database username |
| `db_password` | ✅ | — | Database password |
| `db_class` | ✅ | — | JDBC driver class (e.g. `org.postgresql.Driver`) |
| `GEMINI_API_KEY` | ✅ | — | Google GenAI key for `gemini-embedding-001` embeddings |
| `OPENROUTER_API_KEY` | ✅ | — | OpenRouter API key for LLM chat completions |
| `instruction` | ✅ | — | System prompt injected into `AiService` |
| `REDIS_HOST` | — | `localhost` (`redis` in Compose) | Redis hostname for Spring Session storage |
| `REDIS_PORT` | — | `6379` | Redis port |
| `TESSERACT_DATAPATH` | — | `C:/Program Files/Tesseract-OCR/tessdata` | Path to Tesseract `tessdata` (`/usr/share/tesseract-ocr/5/tessdata` inside Docker) |

---

## 🚀 Quick Start

### 1. Docker Compose

Build the two images and launch `frontend`, `redis`, and `backend`:

```bash
docker build -t backend:1.0 ./Backend
docker build -t frontend:1.0 ./frontend
docker compose up -d
```

Open **http://localhost:3000** in your browser. Nginx serves the React app and proxies all API routes (`/api`, `/products`, `/addProduct`, `/addProductBulk`, `/sellProductBulk`, `/sellpro`, `/stats`, `/transaction`, `/transactions`, `/uploadStockImage`, `/ai`) to `http://backend:8080`.

### 2. Local Development

**Prerequisites:** Java 25, Node.js 22+, Redis 7, PostgreSQL with `pgvector`, and Tesseract OCR (`eng` language pack).

```bash
# Terminal 1 — Start Redis (if not already running)
docker run -d --name iios-redis -p 6379:6379 redis:7-alpine redis-server --appendonly yes

# Terminal 2 — Start Spring Boot Backend (port 8080)
cd Backend
./mvnw spring-boot:run          # Windows: .\mvnw.cmd spring-boot:run

# Terminal 3 — Start Vite Dev Server (port 5173, proxies API to :8080)
cd frontend
npm install
npm run dev
```

Open **http://localhost:5173**.

---

## ☸️ Kubernetes & CI/CD

### Kubernetes Manifests (`k8s/`)

Create the secret referenced by `k8s/backend.yml` (using the same keys listed in [Environment Variables](#️-environment-variables)), then apply the manifests:

```bash
kubectl create secret generic backend-secrets --from-env-file=.env
kubectl apply -f k8s/redis.yml
kubectl apply -f k8s/backend.yml
kubectl apply -f k8s/frontend.yml
```

What gets deployed:
- **Redis** — single replica with AOF persistence and `redis-cli ping` readiness/liveness probes.
- **Backend** — probes `/actuator/health`, CPU/memory requests & limits (`250m`/`512Mi` → `1000m`/`1Gi`), **HPA** (`1–5` replicas at 70% CPU), and **PDB** (`minAvailable: 1`).
- **Frontend** — `NodePort` service on port **`30080`**, **HPA** (`1–3` replicas at 75% CPU).

### Jenkins Pipeline (`Jenkinsfile`)

1. Store your `.env` file in Jenkins Credentials as a **Secret file** with ID `iios-env`.
2. Run the pipeline — it builds `backend:1.0` and `frontend:1.0`, copies the credential file to `.env`, and executes `docker compose up -d`.

<div align="center">
  <img src="docs/screenshots/jenkins-build.png" alt="Jenkins pipeline build #8 passing for RajSingh-ops/iios" width="100%" />
  <br />
  <sub><em>Successful Jenkins CI/CD build (#8) deploying <code>main</code> from <code>RajSingh-ops/iios</code>.</em></sub>
</div>

### Code Quality (SonarQube)

The backend `pom.xml` includes `sonar-maven-plugin` configured for `http://localhost:9000` (`my-spring-app`):

```bash
cd Backend
./mvnw verify org.sonarsource.scanner.maven:sonar-maven-plugin:sonar
```

---

<div align="center">

Built by **[RajSingh-ops](https://github.com/RajSingh-ops)** · **IIOS**

</div>
