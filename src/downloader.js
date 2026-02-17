const { spawn } = require("child_process")
const fs = require("fs")
const path = require("path")
const chalk = require("chalk")
const { sanitize, formatBytes } = require("./utils")

const ffmpegDir = path.dirname(require("ffmpeg-static"))
const COOKIES_FILE = path.join(__dirname, "..", "cookies.txt")
const MAX_RETRIES = 3
const RETRY_DELAY = 3000

function sleep(ms) {
    return new Promise((r) => setTimeout(r, ms))
}

function log(msg) {
    process.stdout.write(`\r\x1b[K  ${msg}`)
}

function logDone(msg) {
    process.stdout.write(`\r\x1b[K  ${msg}\n`)
}

function makeBar(pct) {
    const filled = Math.round(pct / 5)
    return "█".repeat(filled) + "░".repeat(20 - filled)
}

function attemptDownload(video, outputDir, safe, dest, index, total) {
    return new Promise((resolve) => {
        const tag = chalk.gray(`[${index}/${total}]`)
        const name = safe.substring(0, 40)

        const args = [
            "-f", "bestvideo[ext=mp4]+bestaudio[ext=m4a]/bestvideo+bestaudio/best",
            "--merge-output-format", "mp4",
            "--ffmpeg-location", ffmpegDir,
            "--js-runtimes", "node",
            "--remote-components", "ejs:github",
            "--extractor-args", "youtube:lang=tr",
            "--no-warnings",
            "--no-playlist",
            "--concurrent-fragments", "4",
            "--socket-timeout", "30",
            "--retries", "3",
            "--file-access-retries", "3",
            "-o", path.join(outputDir, `${safe}.%(ext)s`),
            "--newline",
            video.url,
        ]

        if (fs.existsSync(COOKIES_FILE)) {
            args.splice(args.indexOf("--no-warnings"), 0, "--cookies", COOKIES_FILE)
        }

        const proc = spawn("yt-dlp", args, { stdio: ["pipe", "pipe", "pipe"] })
        let lastPct = -1
        let quality = ""
        let size = ""
        let stderrMsg = ""
        let lastUpdate = 0

        proc.stdout.on("data", (data) => {
            for (const line of data.toString().split("\n")) {
                const prog = line.match(/\[download\]\s+([\d.]+)%\s+of\s+~?([\d.]+\w+)/)
                if (prog) {
                    const pct = Math.round(parseFloat(prog[1]))
                    size = prog[2]
                    const now = Date.now()
                    if (pct > lastPct && now - lastUpdate > 200) {
                        lastPct = pct
                        lastUpdate = now
                        log(`${tag} ${makeBar(pct)} ${chalk.cyan(`${pct}%`)} ${name} ${chalk.gray(quality || "")} ${chalk.gray(size)}`)
                    }
                }

                const fmt = line.match(/(\d{3,4})p/)
                if (fmt && !quality) quality = fmt[0]

                if (line.includes("[Merger]") || line.includes("[FixupM4a]"))
                    log(`${tag} ${makeBar(95)} ${chalk.cyan("95%")} ${name} ${chalk.yellow("Merging...")}`)

                if (line.includes("has already been downloaded")) {
                    logDone(`${tag} ${chalk.yellow("⊘ SKIP")} ${name}`)
                    resolve({ success: true, skipped: true })
                    return
                }
            }
        })

        proc.stderr.on("data", (data) => {
            stderrMsg += data.toString()
        })

        proc.on("close", (code) => {
            if (code === 0) {
                let finalSize = 0
                try { if (fs.existsSync(dest)) finalSize = fs.statSync(dest).size } catch { }
                logDone(`${tag} ${chalk.green("✔ Done")} ${name} ${chalk.green(quality || "")} ${chalk.gray(formatBytes(finalSize))}`)
                resolve({ success: true, size: finalSize, quality, sizeStr: size })
            } else {
                const errorLine = stderrMsg.split("\n").find((l) => l.includes("ERROR")) || stderrMsg.trim()
                logDone(`${tag} ${chalk.red("✘ Fail")} ${name} ${chalk.red(errorLine.substring(0, 60))}`)
                resolve({ success: false, error: errorLine || `exit code ${code}` })
            }
        })

        proc.on("error", (err) => {
            logDone(`${tag} ${chalk.red("✘ Fail")} ${name} ${chalk.red(err.message)}`)
            resolve({ success: false, error: err.message })
        })
    })
}

async function downloadVideo(video, outputDir, index, total) {
    const safe = sanitize(video.title)
    const dest = path.join(outputDir, `${safe}.mp4`)
    const tag = chalk.gray(`[${index}/${total}]`)
    const name = safe.substring(0, 40)

    if (fs.existsSync(dest)) {
        logDone(`${tag} ${chalk.yellow("⊘ SKIP")} ${name}`)
        return { title: video.title, status: "skipped" }
    }

    for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
        if (attempt > 1) {
            log(`${tag} ${chalk.yellow(`Retry ${attempt}/${MAX_RETRIES}...`)} ${name}`)
            await sleep(RETRY_DELAY * attempt)
        }

        const result = await attemptDownload(video, outputDir, safe, dest, index, total)

        if (result.success) {
            return { title: video.title, status: result.skipped ? "skipped" : "done", size: result.size || 0 }
        }

        if (attempt === MAX_RETRIES) {
            return { title: video.title, status: "error", error: result.error }
        }
    }
}

async function downloadAll(videos, outputDir, concurrency) {
    const results = []
    let idx = 0

    const worker = async () => {
        while (idx < videos.length) {
            const i = idx++
            results.push(await downloadVideo(videos[i], outputDir, i + 1, videos.length))
        }
    }

    await Promise.all(
        Array.from({ length: Math.min(concurrency, videos.length) }, () => worker())
    )
    console.log("")
    return results
}

module.exports = { downloadVideo, downloadAll }
