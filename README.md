# Image + Audio Compression Web App

Full-stack project for compressing image and audio files.

## Tech Stack

- Frontend: React (Vite) + Tailwind CSS
- Backend: Node.js + Express
- Uploads: Multer
- Image compression: Sharp
- Audio compression: fluent-ffmpeg + ffmpeg-static

## Project Structure

```text
img-aud compression/
  client/
  server/
```

## Features

- Upload image/audio files with drag-and-drop
- File type detection on backend (image/audio)
- Image compression with quality options (`low`, `medium`, `high`) and optional resizing
- Audio compression with bitrate options (`64kbps`, `128kbps`, `320kbps`) and output format conversion
- Compression stats:
  - Original file size
  - Compressed file size
  - Compression ratio
- Download compressed file
- Error handling for unsupported formats
- Responsive Tailwind UI
- Bonus:
  - Upload progress bar
  - Loading spinner
  - Original/compressed preview
  - Multiple file upload support

## Backend APIs

- `POST /upload` - Upload and compress a file
- `GET /download/:filename` - Download compressed file
  - Optional query: `?inline=true` for browser preview

## Setup Instructions

### 1) Install dependencies

From project root:

```bash
cd client
npm install

cd ../server
npm install
```

### 2) Configure environment variables

Server:

```bash
cd server
copy .env.example .env
```

Client:

```bash
cd client
copy .env.example .env
```

### 3) Run backend

```bash
cd server
npm run dev
```

### 4) Run frontend

In a new terminal:

```bash
cd client
npm run dev
```

Open the URL shown by Vite (usually `http://localhost:5173`).

## Notes

- `ffmpeg-static` is included, so FFmpeg is bundled automatically for supported platforms.
- Temporary files are stored in `server/temp`.
- Uploaded source files are deleted after processing.
- Compressed files are deleted after download (`GET /download/:filename` without `inline=true`).
