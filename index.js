const fs = require("fs")
const chalk = require("chalk")
const { formatBytes, formatDuration, resolveOutputDir } = require("./src/utils")
const { fetchPlaylist } = require("./src/playlist")
const { downloadAll } = require("./src/downloader")
const { showBanner, showCookieStatus, checkYtdlp, promptUser, confirmStart, showPlaylistInfo, showResults } = require("./src/cli")

async function main() {
    showBanner()

    const version = checkYtdlp()
    if (!version) {
        console.error(chalk.red("\n  ✘ yt-dlp not found! Install it first:"))
        console.error(chalk.yellow("    pip install yt-dlp\n"))
        process.exit(1)
    }
    console.log(chalk.gray(`\n  yt-dlp v${version}`))
    showCookieStatus()

    const answers = await promptUser()
    const outputDir = resolveOutputDir(answers.outputDir)
    const { playlistUrl, concurrency } = answers

    if (!fs.existsSync(outputDir)) {
        fs.mkdirSync(outputDir, { recursive: true })
        console.log(chalk.green(`\n  📁 Created: ${outputDir}`))
    }

    console.log(chalk.cyan("\n  🔍 Fetching playlist info...\n"))

    let playlist
    try {
        playlist = await fetchPlaylist(playlistUrl)
    } catch (err) {
        console.error(chalk.red(`  ✘ ${err.message}`))
        process.exit(1)
    }

    const totalSec = playlist.items.reduce((a, v) => a + (v.duration || 0), 0)
    showPlaylistInfo(playlist, concurrency, outputDir, formatDuration(totalSec))

    if (!(await confirmStart())) {
        console.log(chalk.yellow("\n  Cancelled.\n"))
        process.exit(0)
    }

    console.log(chalk.cyan("\n  🚀 Downloading...\n"))
    const t0 = Date.now()
    const results = await downloadAll(playlist.items, outputDir, concurrency)
    const elapsed = ((Date.now() - t0) / 1000).toFixed(1)

    showResults(results, elapsed, outputDir, formatBytes)
}

main().catch((err) => {
    console.error(chalk.red(`\n  ✘ ${err.message}\n`))
    process.exit(1)
})
