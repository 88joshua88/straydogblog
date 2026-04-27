# Stray Dog Blog

An adventure magazine where users can create and view adventures.

## Stack
- **Frontend**: React + Vite
- **Backend**: Node.js + Express
- **Database**: MongoDB Atlas (Mongoose)
- **Media Storage**: Cloudinary (configured via env vars)

## Getting Started

### 1. Install dependencies

**Server:**
```bash
cd server
npm install
```

**Client:**
```bash
cd client
npm install
```

### 2. Configure environment

```bash
cp server/.env.example server/.env
# Edit server/.env with your MongoDB Atlas URI and Cloudinary credentials
```

### 3. Start the backend (Terminal 1)

```bash
cd server
npm run dev
```

Server runs at: http://localhost:5000
Health check: http://localhost:5000/api/health

### 4. Start the frontend (Terminal 2)

```bash
cd client
npm run dev
```

App runs at: http://localhost:5173
