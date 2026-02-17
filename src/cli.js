const { execSync } = require("child_process")
const fs = require("fs")
const path = require("path")
const chalk = require("chalk")
const inquirer = require("inquirer")

const COOKIES_FILE = path.join(__dirname, "..", "cookies.txt")

const BANNER = `
╔═══════════════════════════════════════════════════════╗
║        🎬  YouTube Playlist Downloader  🎬            ║
║     Best quality · Concurrent downloads · yt-dlp      ║
╚═══════════════════════════════════════════════════════╝`

function showBanner() {
    console.log(chalk.bold.cyan(BANNER))
}

function showCookieStatus() {
    if (fs.existsSync(COOKIES_FILE)) {
        console.log(chalk.green("  🍪 cookies.txt found — authenticated mode\n"))
    } else {
        console.log(chalk.gray("  🍪 No cookies.txt — some videos may require authentication\n"))
    }
}

function checkYtdlp() {
    try {
        return execSync("yt-dlp --version", { encoding: "utf-8", stdio: "pipe" }).trim()
    } catch {
        return null
    }
}

async function promptUser() {
    return inquirer.prompt([
        {
            type: "input",
            name: "playlistUrl",
            message: chalk.yellow("📋 Playlist URL:"),
            validate: (v) => {
                if (!v.trim()) return "URL cannot be empty."
                if (!v.includes("youtube.com") && !v.includes("youtu.be")) return "Enter a valid YouTube URL."
                return true
            },
        },
        {
            type: "input",
            name: "outputDir",
            message: chalk.yellow("📁 Download directory:"),
            default: path.join(process.cwd(), "downloads"),
            validate: (v) => v.trim() ? true : "Path cannot be empty.",
        },
        {
            type: "number",
            name: "concurrency",
            message: chalk.yellow("⚡ Parallel downloads:"),
            default: 4,
            validate: (v) => (v >= 1 && v <= 10) ? true : "Enter a number between 1 and 10.",
        },
    ])
}

async function confirmStart() {
    const { go } = await inquirer.prompt([{
        type: "confirm",
        name: "go",
        message: chalk.yellow("Start downloading?"),
        default: true,
    }])
    return go
}

function showPlaylistInfo(playlist, concurrency, outputDir, totalDuration) {
    console.log(chalk.bold.white(`  📋 ${playlist.title}`))
    console.log(chalk.white(`  👤 ${playlist.author}`))
    console.log(chalk.white(`  🎥 ${playlist.items.length} videos · ${totalDuration}`))
    console.log(chalk.white(`  ⚡ ${concurrency} parallel · Best quality`))
    console.log(chalk.white(`  📁 ${outputDir}\n`))
}

function showResults(results, elapsed, outputDir, formatBytes) {
    const done = results.filter((r) => r.status === "done")
    const skipped = results.filter((r) => r.status === "skipped")
    const failed = results.filter((r) => r.status === "error")
    const totalBytes = done.reduce((a, r) => a + (r.size || 0), 0)

    console.log(chalk.bold.cyan(`
╔═══════════════════════════════════════════════════════╗
║                     📊  Summary                       ║
╚═══════════════════════════════════════════════════════╝`))

    console.log(chalk.green(`  ✔ Downloaded : ${done.length} videos`))
    if (skipped.length) console.log(chalk.yellow(`  ⊘ Skipped    : ${skipped.length} videos`))
    if (failed.length) {
        console.log(chalk.red(`  ✘ Failed     : ${failed.length} videos`))
        failed.forEach((e) => console.log(chalk.red(`    - ${e.title}: ${e.error}`)))
    }
    console.log(chalk.white(`  📦 Total size : ${formatBytes(totalBytes)}`))
    console.log(chalk.white(`  ⏱️  Time       : ${elapsed}s`))
    console.log(chalk.white(`  📁 Location   : ${outputDir}\n`))

    if (failed.length && !fs.existsSync(COOKIES_FILE)) {
        console.log(chalk.yellow(`  💡 Some downloads failed. To fix "Sign in" errors:`))
        console.log(chalk.yellow(`     1. Install browser extension: "Get cookies.txt LOCALLY"`))
        console.log(chalk.yellow(`     2. Go to youtube.com (make sure you're logged in)`))
        console.log(chalk.yellow(`     3. Export cookies and save as cookies.txt in project root`))
        console.log(chalk.yellow(`     4. Re-run the downloader\n`))
    }
}

module.exports = { showBanner, showCookieStatus, checkYtdlp, promptUser, confirmStart, showPlaylistInfo, showResults }
