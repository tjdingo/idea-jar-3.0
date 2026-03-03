# Idea Jar Setup Guide (Non-Technical)

This guide is written for someone who is not technical.  
Follow it exactly in order, one step at a time.

## What you will do

You are going to:
1. Install two apps on your computer
2. Create 3 online accounts (Clerk, OpenAI, Vercel)
3. Copy a few keys into one file
4. Run 4 commands
5. Open the app in your browser

---

## Part 1: Install required apps

### 1) Install Node.js
- Go to: https://nodejs.org
- Download **LTS** version
- Install with default settings

### 2) Install Docker Desktop
- Go to: https://www.docker.com/products/docker-desktop/
- Download for Mac
- Install and open it once
- Wait until Docker says it is running

---

## Part 2: Create the required accounts

You need free accounts for:
- Clerk (login system)
- OpenAI (assistant responses)
- Vercel (photo storage token)

### 3) Clerk account
- Go to: https://clerk.com
- Create account and create one app/project
- Find:
  - `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`
  - `CLERK_SECRET_KEY`

### 4) OpenAI account
- Go to: https://platform.openai.com
- Create API key
- Copy:
  - `OPENAI_API_KEY`

### 5) Vercel account + Blob
- Go to: https://vercel.com
- Create a project (or open existing)
- Create/connect a Blob store
- Copy:
  - `BLOB_READ_WRITE_TOKEN`

---

## Part 3: Fill environment file

### 6) Open terminal in your project folder and run:

```bash
cp .env.example .env.local
```

### 7) Open `.env.local` in your editor
Replace placeholder values with your real keys:

- `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`
- `CLERK_SECRET_KEY`
- `DATABASE_URL`
- `OPENAI_API_KEY`
- `BLOB_READ_WRITE_TOKEN`

For local database, use this exact value:

```text
DATABASE_URL=postgres://postgres:postgres@localhost:5432/idea_jar
```

---

## Part 4: Run setup commands

Run these commands in order:

### 8) Install packages

```bash
npm install
```

### 9) Quick check for missing keys

```bash
npm run preflight
```

If it says missing values, open `.env.local` and fill them.

### 10) Start local database

```bash
docker compose up -d
```

### 11) Create database tables

```bash
npm run db:migrate
```

### 12) Start the app

```bash
npm run dev
```

Now open:

http://localhost:3000

---

## Part 5: First test flow (manual)

After opening the app:
1. Sign up / sign in
2. Create a Jar
3. Add an Idea
4. Create an Event from one or more ideas
5. Complete the Event
6. Upload a photo to that event
7. Create Assistant thread
8. Send a message (example: “Find coffee spots nearby”)
9. Save one Assistant result

If all those work, your local setup is successful.

---

## Common issues

### “It says key missing”
- Run `npm run preflight` again
- Check `.env.local` and make sure there are no extra spaces

### “Database connection error”
- Make sure Docker Desktop is open and running
- Run `docker compose up -d` again

### “Login page not working”
- In Clerk dashboard, verify local redirect URL includes:
  - `http://localhost:3000`

### “Assistant fails”
- Check `OPENAI_API_KEY` in `.env.local`
- Make sure your OpenAI account has API access enabled
