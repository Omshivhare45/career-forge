# CareerForge 🚀

CareerForge is a career-guidance and skill-tracking platform for BTech/engineering students. It helps students choose a career domain, follow a structured roadmap, track progress, attempt assessments, earn badges, and get guided by an AI career agent.

## Tech Stack
- **Frontend**: React.js, Tailwind CSS (v4), React Router, Axios, Recharts
- **Backend**: Node.js, Express.js
- **Database**: MongoDB & Mongoose
- **Authentication**: JWT (JSON Web Tokens)
- **AI Integration**: OpenAI (Configurable API Key)

## Project Structure

- `/client` - Frontend React application (Vite)
- `/server` - Backend Node/Express API

## Docker containers

The application is split into three independently runnable containers:

| Container | Module | Host port | Internal port |
| --- | --- | ---: | ---: |
| `careerforge-mongo` | MongoDB data store | `27017` | `27017` |
| `careerforge-backend` | Express API | `5000` | `5000` |
| `careerforge-frontend` | React build served by Nginx | `5173` | `80` |

Persistent MongoDB data is stored in the `mongo-data` Docker volume.

### Run the complete application

Docker Engine with Docker Compose v2 is required.

```bash
# From the project root
cp .env.example .env
docker compose up --build
```

Open `http://localhost:5173`. The API is available at `http://localhost:5000` and the health check is `http://localhost:5000/api/health`.

Stop the stack without deleting data:

```bash
docker compose down
```

Stop the stack and delete database data:

```bash
docker compose down -v
```

### Run containers separately

Start only the database:

```bash
docker compose up mongo
```

Start only the backend:

```bash
docker compose up --build backend
```

Start only the frontend:

```bash
docker compose up --build frontend
```

Build and run individual images without Compose:

```bash
docker build -t careerforge-backend ./server
docker run --rm -p 5000:5000 \
  -e NODE_ENV=development \
  -e MONGODB_URI=mongodb://host.docker.internal:27017/careerforge \
  -e JWT_SECRET=replace-this-secret \
  careerforge-backend

docker build -t careerforge-frontend ./client
docker run --rm -p 5173:80 careerforge-frontend

docker run --name careerforge-mongo -d -p 27017:27017 \
  -v careerforge-mongo-data:/data/db mongo:7
```

To use ports or public settings other than the defaults, copy `.env.example` to `.env` and update `FRONTEND_PORT`, `BACKEND_PORT`, `MONGO_PORT`, `VITE_API_URL`, `CLIENT_URL`, `JWT_SECRET`, and the optional AI/Google and backend-only [OnlineCompiler configuration](EXECUTION.md) before starting Compose.

### Seed the containerized database

The seed is an on-demand tool, not a persistent container:

```bash
docker compose --profile tools run --rm seed
```


### Docker troubleshooting

```bash
docker compose ps
docker compose logs frontend
docker compose logs backend
docker compose logs mongo
docker compose exec backend node -e "console.log(process.env.MONGODB_URI)"
```

## Features
- **14 Career Domains**: Comprehensive roadmaps from Web Dev to Data Science.
- **Progress Tracking**: Heatmaps, topic completion, phase-wise tracking.
- **Assessments & Badges**: HackerRank certification integration and custom badges.
- **AI Career Mentor**: Get personalized advice based on your domain and progress.
- **Admin Dashboard**: Manage domains, phases, topics, users, and resources.

## Prerequisites
- Node.js (v18+)
- MongoDB running locally or a MongoDB Atlas URI

## Setup Instructions

### 1. Backend Setup

```bash
cd server
npm install
```

Copy the `.env.example` to `.env` and fill in your details:
```bash
cp .env.example .env
```
Ensure you provide a valid `MONGODB_URI` and `JWT_SECRET`. If you have an OpenAI API key, add it to `AI_API_KEY`.

Start the backend:
```bash
npm run dev
```

### 2. Database Seeding

An operator with database access can insert missing default curriculum and resources into a non-production database. Set `NODE_ENV` to `development` or `test` and provide `SEED_MONGODB_URI` in the operator's process environment, including the target database name. Use credentials scoped to that database. The CLI does not load application `.env` files.

```bash
cd server
npm run seed -- --confirm-non-production
```
