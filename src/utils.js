const path = require("path")

function sanitize(name) {
    return name.replace(/[<>:"/\\|?*\x00-\x1f]/g, "_").trim()
}

function formatBytes(bytes) {
    if (!bytes || bytes === 0) return "0 B"
    const k = 1024
    const units = ["B", "KB", "MB", "GB"]
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return (bytes / Math.pow(k, i)).toFixed(1) + " " + units[i]
}

function formatDuration(sec) {
    if (!sec) return "0:00"
    const h = Math.floor(sec / 3600)
    const m = Math.floor((sec % 3600) / 60)
    const s = Math.floor(sec % 60)
    if (h > 0) return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`
    return `${m}:${String(s).padStart(2, "0")}`
}

function resolveOutputDir(rawPath) {
    return path.resolve(rawPath.replace(/^["']|["']$/g, "").trim())
}

module.exports = { sanitize, formatBytes, formatDuration, resolveOutputDir }
