# 🎬 YouTube Playlist Downloader

Download entire YouTube playlists at the **highest available quality** (4K/1080p/720p) with concurrent downloads.

![Node.js](https://img.shields.io/badge/Node.js-18+-green?logo=node.js)
![License](https://img.shields.io/badge/License-MIT-blue)
![yt-dlp](https://img.shields.io/badge/yt--dlp-powered-red?logo=youtube)

## Features

- 🎥 **Best Quality** — Automatically selects the highest available resolution
- ⚡ **Concurrent Downloads** — Download multiple videos simultaneously (1–10)
- 📊 **Progress Bars** — Real-time multi-progress bars with speed and quality info
- 🔄 **Resume Support** — Skips already downloaded videos
- 🎵 **Auto Merge** — Merges video + audio streams via bundled ffmpeg
- 🍪 **Cookie Auth** — Supports cookies.txt for bypassing YouTube bot protection
- 💻 **Interactive CLI** — Simple prompts for URL, directory, and parallelism

## Prerequisites

- [Node.js](https://nodejs.org/) 18+
- [yt-dlp](https://github.com/yt-dlp/yt-dlp):
  ```bash
  pip install yt-dlp
  ```

## Installation

```bash
git clone https://github.com/YOUR_USERNAME/youtube-playlist-downloader.git
cd youtube-playlist-downloader
npm install
```

## Cookie Setup (Required)

YouTube blocks automated downloads with "Sign in to confirm you're not a bot" errors. To fix this, you need to export your browser cookies:

1. Install the **"Get cookies.txt LOCALLY"** browser extension:
   - [Chrome](https://chromewebstore.google.com/detail/get-cookiestxt-locally/cclelndahbckbenkjhflpdbgdldlbecc)
   - [Firefox](https://addons.mozilla.org/en-US/firefox/addon/get-cookies-txt-locally/)

2. Go to [youtube.com](https://www.youtube.com) and make sure you're **logged in**

3. Click the extension icon → **Export** → Save the file

4. Place the file as `cookies.txt` in the project root:
   ```
   youtube-playlist-downloader/
   ├── cookies.txt   ← here
   ├── index.js
   └── src/
   ```

> [!IMPORTANT]
> The `cookies.txt` file must start with `# Netscape HTTP Cookie File` on the first line. Most extensions add this automatically. If yours doesn't, add it manually.

> [!WARNING]
> Never share your `cookies.txt` file — it contains your YouTube session. The `.gitignore` already excludes it from commits.

## Usage

```bash
node index.js
```

Or on Windows, double-click `start.bat`.

You'll be prompted for:

| Prompt | Description | Default |
|--------|-------------|---------|
| Playlist URL | Any public YouTube playlist | — |
| Download directory | Where to save videos | `./downloads` |
| Parallel downloads | Simultaneous downloads | 4 |

### Demo

```
╔═══════════════════════════════════════════════════════╗
║        🎬  YouTube Playlist Downloader  🎬            ║
║     Best quality · Concurrent downloads · yt-dlp      ║
╚═══════════════════════════════════════════════════════╝

  yt-dlp v2026.2.4
  🍪 cookies.txt found — authenticated mode

? 📋 Playlist URL: https://youtube.com/playlist?list=PLxxxxxxx
? 📁 Download directory: ./videos
? ⚡ Parallel downloads: 4
? Start downloading? Yes

  🚀 Downloading...

 █████████████████████ │ 100% │ Video Title 1                  │ ✔ 1080p 250.3 MB
 █████████████████████ │ 100% │ Video Title 2                  │ ✔ 720p 180.1 MB
 ████████░░░░░░░░░░░░░ │  40% │ Video Title 3                  │ 1080p 40% 120MiB
```

## Project Structure

```
youtube-playlist-downloader/
├── index.js              → Entry point
├── src/
│   ├── cli.js            → Banner, prompts, result display
│   ├── downloader.js     → Video download + batch manager
│   ├── playlist.js       → Playlist fetching via yt-dlp
│   └── utils.js          → Sanitize, format helpers
├── cookies.txt           → Your YouTube cookies (not committed)
├── package.json
├── start.bat             → Windows launcher
├── LICENSE
└── README.md
```

## How It Works

1. **Fetch** — Retrieves playlist metadata using `yt-dlp --flat-playlist --dump-json`
2. **Download** — Spawns concurrent `yt-dlp` processes with `bestvideo+bestaudio` format
3. **Merge** — Uses bundled `ffmpeg-static` to merge video + audio into `.mp4`
4. **Track** — Parses `yt-dlp` stdout in real-time for progress bars

## Troubleshooting

| Issue | Solution |
|-------|----------|
| `yt-dlp not found` | Run `pip install yt-dlp` |
| `Sign in to confirm` errors | Set up `cookies.txt` (see above) |
| `does not look like a Netscape format` | Add `# Netscape HTTP Cookie File` as the first line of `cookies.txt` |
| Videos downloading as separate files | Run `npm install ffmpeg-static` |
| Slow downloads | Increase parallel downloads (max 10) |

## License

MIT
