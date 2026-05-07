# SpotDL Desktop (SpotiPlaylistDL)

A lightweight native desktop application that wraps the `spotDL` CLI, allowing you to easily download Spotify playlists directly to your hard drive with a modern UI.

Built entirely locally with zero cloud servers required.

---

# Tech Stack

## Frontend
- React
- TypeScript
- Vite
- Tailwind CSS

## Desktop Environment
- Tauri (Rust)

## Downloader Engine
- Python
- spotDL
- FFmpeg

---

# Features

- Download Spotify playlists locally
- Lightweight native desktop app
- Modern UI powered by React + Tailwind
- No cloud servers required
- Direct filesystem downloads
- Uses the powerful `spotDL` engine

---

# Prerequisites

Because this app acts as a GUI wrapper for local terminal tools, you must install the following on your machine:

## 1. Node.js
Required for running the React frontend.

Download:
https://nodejs.org/

---

## 2. Rust
Required for compiling the Tauri backend.

Install:
https://www.rust-lang.org/tools/install

---

## 3. Python 3.7+
Required by `spotDL`.

Download:
https://www.python.org/downloads/

---

## 4. FFmpeg
Required by `spotDL` for audio conversion.

Download:
https://ffmpeg.org/download.html

Make sure FFmpeg is added to your system PATH.

---

## 5. spotDL

Install via terminal:

```bash
pip install spotdl
```

Verify installation:

```bash
spotdl --version
```

---

# Installation

Clone the repository:

```bash
git clone <your-repo-url>
cd <your-project-folder>
```

Install dependencies:

```bash
npm install
```

---

# Running the App

Start the development app:

```bash
npm run tauri dev
```

---

# Building the App

Build a production desktop application:

```bash
npm run tauri build
```

The generated executable will be located inside:

```txt
src-tauri/target/release/
```

---

# Notes

- This application does not host or distribute music.
- Downloads are performed locally on the user's machine using `spotDL`.
- Some songs may fail depending on source availability.

---

# Disclaimer

This project is intended for educational and personal use only.

Please support artists by using official music platforms whenever possible.
