# Adventure Book — Frontend

A React single-page application for browsing, managing, and playing choose-your-own-adventure books.

> The backend API must be running before starting the frontend. See the backend repository for setup instructions.

## Prerequisites

| Tool | Version |
|---|---|
| Node.js | 18 LTS or later |

## Getting started

```bash
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

Vite proxies all `/api/*` requests to `http://localhost:8080`, so no CORS configuration is needed during development.

## Available scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the dev server with hot module replacement |
| `npm run build` | Compile and bundle for production (output: `dist/`) |
| `npm run preview` | Serve the production build locally for testing |
| `npm run lint` | Run ESLint |

## Production build

```bash
npm run build
```

The `dist/` folder contains a fully static site. When deploying, configure your web server to:

1. Proxy `/api/*` requests to the backend.
2. Serve `index.html` for all other routes (required for client-side routing).

Example Nginx snippet:

```nginx
location /api/ {
    proxy_pass http://localhost:8080;
}

location / {
    root /var/www/adventure-book;
    try_files $uri $uri/ /index.html;
}
```

## Tech stack

| | |
|---|---|
| UI framework | React 19 |
| Build tool | Vite 8 |
| Routing | React Router v7 |
