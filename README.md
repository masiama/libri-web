# Libri Web

User-facing app for the Libri book catalog. Keep your own library, search the
catalogue, and scan barcodes with your camera to check or add books.

Built with React, Vite, TypeScript, TanStack Router, Tailwind CSS, and Clerk
authentication.

## Features

- Your own library, sorted by date added, title, or author
- Search the whole catalogue from the header; books you own show a check
- Book pages with cover, ISBN, barcode, sharing, and add or remove
- Barcode scanner with Check and Add modes and a list of books scanned in the
  session
- Sign in, sign up, and password reset
- Light and dark theme
- Works on phones, tablets, and desktops, and installs on a phone's home
  screen

## Requirements

- Node.js 22+
- pnpm
- A running [`libri-api`](https://github.com/masiama/libri-api) instance
- A Clerk application with a publishable key

## Environment variables

Create a local env file from the example:

```bash
cp .env.example .env
```

Available variables:

```bash
VITE_CLERK_PUBLISHABLE_KEY=pk_***
VITE_API_BASE=http://localhost:8080
```

`VITE_API_BASE` should point to the host running
[`libri-api`](https://github.com/masiama/libri-api).

## Getting started

Install dependencies:

```bash
pnpm install
```

Start the development server:

```bash
pnpm dev
```

The app runs on [http://localhost:3001](http://localhost:3001).

## Authentication

`libri-web` signs users in with Clerk and sends a Bearer token to
[`libri-api`](https://github.com/masiama/libri-api). Signed-out visitors are
sent to the sign-in page.
