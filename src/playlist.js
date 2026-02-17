const { spawn } = require("child_process")

function fetchPlaylist(url) {
    return new Promise((resolve, reject) => {
        const proc = spawn("yt-dlp", [
            "--flat-playlist", "--dump-json", "--no-warnings",
            "--extractor-args", "youtube:lang=tr",
            url,
        ], {
            stdio: ["pipe", "pipe", "pipe"],
        })

        let stdout = ""
        let stderr = ""
        proc.stdout.on("data", (d) => (stdout += d))
        proc.stderr.on("data", (d) => (stderr += d))

        proc.on("close", (code) => {
            if (code !== 0 && !stdout.length)
                return reject(new Error(stderr || `yt-dlp exit code ${code}`))

            const videos = []
            let title = "Unknown Playlist"
            let author = "Unknown Channel"

            for (const line of stdout.trim().split("\n")) {
                try {
                    const item = JSON.parse(line)
                    if (item.playlist_title) title = item.playlist_title
                    if (item.playlist_uploader || item.uploader || item.channel)
                        author = item.playlist_uploader || item.uploader || item.channel

                    videos.push({
                        url: item.url || item.webpage_url || `https://www.youtube.com/watch?v=${item.id}`,
                        title: item.title || `Video ${item.id}`,
                        duration: item.duration || 0,
                        id: item.id,
                    })
                } catch { }
            }

            if (!videos.length) return reject(new Error("No videos found in playlist."))
            resolve({ title, author, items: videos })
        })
    })
}

module.exports = { fetchPlaylist }
