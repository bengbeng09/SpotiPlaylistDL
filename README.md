SpotDL Desktop (SpotiPlaylistDL)

A lightweight, native desktop application that wraps the spotDL CLI, allowing you to easily
download Spotify playlists directly to your hard drive with a modern UI.
Built entirely locally with zero cloud servers required.

Tech Stack
Frontend: React, TypeScript, Vite, Tailwind CSS
Backend / Desktop Environment: Tauri (Rust)
Downloader Engine: Python, spotDL, FFmpeg

Prerequisites

Because this app acts as a GUI wrapper for local terminal tools, you must have the following
installed on your machine:

1. Node.js (For running the React frontend)
2. Rust (For compiling the Tauri backend)
3. Python 3.7+ (Required for spotDL)
4. FFmpeg (Required by spotDL for audio conversion)
5. spotDL (Install via terminal: pip install spotdl )