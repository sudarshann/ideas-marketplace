# Docker Setup — Ideas Marketplace

Containerized Next.js app. Supabase runs separately via `supabase start`.

## Prerequisites

```bash
supabase start
```

Note the API URL and anon key from the output.

## Setup

Copy the example env and fill in your values:

```bash
cp .env.example .env
```

```bash
# .env
NEXT_PUBLIC_SUPABASE_URL=http://host.docker.internal:54321
NEXT_PUBLIC_SUPABASE_ANON_KEY=<your-anon-key>
NEXT_PUBLIC_RAZORPAY_KEY_ID=<your-razorpay-key-id>
RAZORPAY_KEY_ID=<your-razorpay-key-id>
RAZORPAY_KEY_SECRET=<your-razorpay-key-secret>
```

Use `host.docker.internal` (not `localhost`) so the container can reach Supabase on the host.

## Usage

```bash
docker compose up -d --build    # Start (detached)
docker compose up --build       # Start (foreground, with logs)
docker compose down             # Stop
```

App: `http://localhost:3000`

## Production

```bash
docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d --build
```
