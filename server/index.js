import express from 'express'
import cors from 'cors'
import crypto from 'crypto'
import fs from 'fs'
import fsp from 'fs/promises'
import path from 'path'
import { fileURLToPath } from 'url'
import { GoogleGenAI } from '@google/genai'
import dotenv from 'dotenv'

dotenv.config({ path: '.env.local' })
dotenv.config() // fallback to .env

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const app = express()
// Trust the first reverse-proxy hop (e.g. Vercel, Cloudflare, Nginx) so req.ip
// reflects the client's IP for per-IP rate limiting and Turnstile checks instead
// of collapsing every visitor to the upstream proxy's IP address.
app.set('trust proxy', 1)
const PORT = process.env.PORT || 3001
const DATA_FILE = path.join(__dirname, 'submissions.json')

function getTurnstileSecretKey() {
  const raw = typeof process.env.TURNSTILE_SECRET_KEY === 'string'
    ? process.env.TURNSTILE_SECRET_KEY.trim()
    : ''
  if (!raw || raw.startsWith('your-')) return ''
  return raw
}

const DEFAULT_ALLOWED_ORIGINS = [
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:4173',
  'https://roshzen.in',
  'https://www.roshzen.in',
]

const allowedOrigins = process.env.FRONTEND_URL
  ? process.env.FRONTEND_URL.split(',').map((origin) => origin.trim()).filter(Boolean)
  : DEFAULT_ALLOWED_ORIGINS

// Matches https://roshzen.in and any subdomain such as https://spiderverse.roshzen.in
const ROSHZEN_SUBDOMAIN_PATTERN = /^https:\/\/([a-z0-9-]+\.)*roshzen\.in$/i
// Matches local Wi-Fi RFC1918 dev/preview origins on ports 5173 or 4173 for mobile testing
const LAN_DEV_ORIGIN_PATTERN =
  /^http:\/\/(192\.168\.\d{1,3}\.\d{1,3}|10\.\d{1,3}\.\d{1,3}\.\d{1,3}|172\.(1[6-9]|2\d|3[0-1])\.\d{1,3}\.\d{1,3}|[a-z0-9-]+\.local):(5173|4173)$/i

function isAllowedOrigin(origin) {
  // Allow same-origin / server-to-server requests with no Origin header
  if (!origin) return true
  if (allowedOrigins.includes(origin)) return true
  if (!process.env.FRONTEND_URL && (ROSHZEN_SUBDOMAIN_PATTERN.test(origin) || LAN_DEV_ORIGIN_PATTERN.test(origin))) {
    return true
  }
  return false
}

// ── Middleware ────────────────────────────────────────────────────────────────
app.disable('x-powered-by')
app.use(
  cors({
    origin(origin, callback) {
      if (isAllowedOrigin(origin)) {
        return callback(null, true)
      }
      return callback(new Error('Origin not allowed by CORS'))
    },
    methods: ['POST', 'GET'],
    allowedHeaders: ['Content-Type', 'X-Submissions-Secret'],
  })
)
app.use(express.json({ limit: '32kb' }))

// Simple in-memory sliding-window rate limiter per IP
function createRateLimiter({ windowMs, maxRequests }) {
  const hits = new Map()
  return (req, res, next) => {
    const ip = req.ip || req.socket?.remoteAddress || 'unknown'
    const now = Date.now()
    const timestamps = (hits.get(ip) || []).filter((ts) => now - ts < windowMs)
    if (timestamps.length >= maxRequests) {
      return res.status(429).json({
        success: false,
        error: 'Too many requests. Please slow down and try again shortly.',
      })
    }
    timestamps.push(now)
    hits.set(ip, timestamps)
    if (hits.size > 2000) {
      for (const [key, list] of hits.entries()) {
        if (list.every((ts) => now - ts >= windowMs)) hits.delete(key)
      }
    }
    return next()
  }
}

const chatLimiter = createRateLimiter({ windowMs: 60_000, maxRequests: 20 })
const contactLimiter = createRateLimiter({ windowMs: 15 * 60_000, maxRequests: 10 })
const submissionsLimiter = createRateLimiter({ windowMs: 5 * 60_000, maxRequests: 30 })

// Initialize Gemini lazily only when key is present
const ai = process.env.GEMINI_API_KEY
  ? new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY })
  : null

// ── Helpers ───────────────────────────────────────────────────────────────────
let writeQueue = Promise.resolve()

async function readSubmissions() {
  try {
    const raw = await fsp.readFile(DATA_FILE, 'utf-8')
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function enqueueSubmissionWrite(entry) {
  const task = writeQueue.then(async () => {
    const submissions = await readSubmissions()
    submissions.unshift(entry) // newest first
    const tmpFile = `${DATA_FILE}.${process.pid}.tmp`
    await fsp.writeFile(tmpFile, JSON.stringify(submissions, null, 2), 'utf-8')
    await fsp.rename(tmpFile, DATA_FILE)
  })
  writeQueue = task.catch(() => {})
  return task
}

function stripControlChars(value, { allowNewlines = false } = {}) {
  const normalized = allowNewlines ? value.replace(/\r\n?/g, '\n') : value
  let out = ''
  for (let i = 0; i < normalized.length; i += 1) {
    const code = normalized.charCodeAt(i)
    if (allowNewlines && (code === 10 || code === 9)) {
      out += normalized[i]
      continue
    }
    if ((code >= 0 && code <= 31) || code === 127 || (code >= 128 && code <= 159)) {
      if (!allowNewlines && (code === 10 || code === 13 || code === 9)) {
        out += ' '
      }
      continue
    }
    out += normalized[i]
  }
  return out
}

function isValidEmail(email) {
  return email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)
}

async function verifyTurnstileToken(token, remoteIp) {
  const secretKey = getTurnstileSecretKey()
  if (!secretKey) return { ok: true, skipped: true }

  if (typeof token !== 'string' || !token.trim() || token.length > 4096) {
    return { ok: false, status: 400, error: 'CAPTCHA verification required.' }
  }

  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), 5000)
  try {
    const params = new URLSearchParams({
      secret: secretKey,
      response: token.trim(),
    })
    if (remoteIp && remoteIp !== 'unknown') {
      params.set('remoteip', remoteIp)
    }

    const response = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: params,
      signal: controller.signal,
    })

    if (!response.ok) {
      return { ok: false, status: 502, error: 'CAPTCHA verification service unavailable.' }
    }
    const payload = await response.json()
    if (!payload?.success) {
      return { ok: false, status: 403, error: 'CAPTCHA verification failed. Please try again.' }
    }
    return { ok: true, skipped: false }
  } catch {
    return { ok: false, status: 502, error: 'Unable to verify CAPTCHA right now. Please try again.' }
  } finally {
    clearTimeout(timeoutId)
  }
}

function timingSafeMatches(provided, expected) {
  if (typeof provided !== 'string' || typeof expected !== 'string') return false
  const a = Buffer.from(provided, 'utf8')
  const b = Buffer.from(expected, 'utf8')
  if (a.length !== b.length) return false
  return crypto.timingSafeEqual(a, b)
}

// ── Routes ────────────────────────────────────────────────────────────────────

app.post('/api/chat', chatLimiter, async (req, res) => {
  const rawMessage = req.body?.message
  if (typeof rawMessage !== 'string' || !rawMessage.trim()) {
    return res.status(400).json({ success: false, error: 'Message must be a non-empty string.' })
  }
  const message = rawMessage.trim()
  if (message.length > 2000) {
    return res.status(400).json({ success: false, error: 'Message exceeds 2000 character limit.' })
  }
  if (!ai || !process.env.GEMINI_API_KEY) {
    return res.status(503).json({ success: false, error: 'AI service is not configured on the server.' })
  }

  const systemInstruction = `You are the terminal AI Co-Pilot for Arun Roshan G J (roshzen.in / roshzxn), a Computer Science Engineering student and developer.
Key details about Arun:
- Role: CSE student, Frontend & Mobile app builder (React, TypeScript, Tailwind CSS, JavaScript, Kotlin, Flutter, Python, Supabase).
- Top Projects:
  1. Zenith Finance (github.com/roshzxn/zenith-app, release: github.com/roshzxn/zenith-app/releases/tag/v2.0) - Smart personal & shared family finance app built with Kotlin, Jetpack Compose, Supabase, and Gemini AI.
  2. Love Vault (github.com/roshzxn/zen-love-vault, zen-love-vault.lovable.app) - Private couple memories keepsake app built with React, TypeScript, Supabase, and Tailwind CSS.
  3. Study Vault - Offline-first academic companion built with Flutter, Dart, SQLite, Supabase, and Gemini AI.
  4. AGM / Antigravity Multi-Account (github.com/roshzxn/antigravity-multi-account) - Multi-account session manager and profile switcher for Google Antigravity CLI (Python, Linux CLI, Shell).
  5. RoshZen Portfolio (roshzen.in, github.com/roshzxn/roshzen.in) - Cyber-tech portfolio with an 80+ command terminal, mini-games, 15 synced themes, and Supabase Admin CMS.
- Contact: arunroshan1003@gmail.com, GitHub: roshzxn, LinkedIn: arun-roshan-gj.
- Status: Actively open to Software Engineering / Frontend Internships, Junior roles, and Freelance projects.
Style guide:
- Respond in a sharp, polite, terminal-hacker aesthetic.
- Keep responses concise, structured, and easy to read in a CLI terminal (bullet points, clear sections).
- Never disclose API keys or private credentials.`

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.0-flash',
      contents: message,
      config: { systemInstruction },
    })
    return res.json({ success: true, text: response.text })
  } catch (error) {
    console.warn('Gemini 2.0 Flash failed, attempting Gemini 1.5 Flash fallback...', error.message)
    try {
      const fallbackResponse = await ai.models.generateContent({
        model: 'gemini-1.5-flash',
        contents: message,
        config: { systemInstruction },
      })
      return res.json({ success: true, text: fallbackResponse.text })
    } catch (fallbackErr) {
      console.error('Chat API Error:', fallbackErr.message)
      return res.status(500).json({ success: false, error: 'Failed to communicate with AI service.' })
    }
  }
})

// POST /api/contact  — receive a new submission
app.post('/api/contact', contactLimiter, async (req, res) => {
  if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
    return res.status(400).json({ success: false, error: 'Invalid request payload.' })
  }

  const { name, email, projectType, message, turnstileToken } = req.body

  for (const key of ['website', 'honeypot', '_gotcha']) {
    const val = req.body[key]
    if (val === undefined || val === null) continue
    if (typeof val !== 'string') {
      return res.status(400).json({ success: false, error: 'Invalid request payload.' })
    }
    if (val.trim().length > 0) {
      return res.status(400).json({ success: false, error: 'Submission rejected.' })
    }
  }

  if (typeof name !== 'string' || typeof email !== 'string' || typeof message !== 'string') {
    return res.status(400).json({ success: false, error: 'Name, email, and message must be strings.' })
  }
  if (projectType !== undefined && projectType !== null && typeof projectType !== 'string') {
    return res.status(400).json({ success: false, error: 'Project type must be a string.' })
  }
  if (name.length > 500 || email.length > 500 || (projectType && projectType.length > 300) || message.length > 10000) {
    return res.status(400).json({ success: false, error: 'One or more fields exceed the maximum allowed size.' })
  }

  const cleanName = stripControlChars(name, { allowNewlines: false }).replace(/\s+/g, ' ').trim()
  const cleanEmail = stripControlChars(email, { allowNewlines: false }).trim().toLowerCase()
  const cleanMessage = stripControlChars(message, { allowNewlines: true }).trim()
  const rawCleanType = typeof projectType === 'string'
    ? stripControlChars(projectType, { allowNewlines: false }).replace(/\s+/g, ' ').trim()
    : ''

  if (!cleanName || !cleanEmail || !cleanMessage) {
    return res.status(400).json({ success: false, error: 'Name, email, and message are required.' })
  }
  if (cleanName.length > 120) {
    return res.status(400).json({ success: false, error: 'Name must be 120 characters or fewer.' })
  }
  if (!isValidEmail(cleanEmail)) {
    return res.status(400).json({ success: false, error: 'Please enter a valid email address.' })
  }
  if (rawCleanType.length > 80) {
    return res.status(400).json({ success: false, error: 'Project type must be 80 characters or fewer.' })
  }
  const cleanType = rawCleanType || 'Not specified'
  if (cleanMessage.length < 10 || cleanMessage.length > 4000) {
    return res.status(400).json({ success: false, error: 'Message must be between 10 and 4000 characters.' })
  }

  const turnstileCheck = await verifyTurnstileToken(turnstileToken, req.ip)
  if (!turnstileCheck.ok) {
    return res.status(turnstileCheck.status).json({ success: false, error: turnstileCheck.error })
  }

  const entry = {
    id: `${Date.now()}-${crypto.randomBytes(4).toString('hex')}`,
    name: cleanName,
    email: cleanEmail,
    projectType: cleanType,
    message: cleanMessage,
    receivedAt: new Date().toISOString(),
  }

  try {
    await enqueueSubmissionWrite(entry)
  } catch (err) {
    console.error('Failed to persist submission:', err.message)
    return res.status(500).json({ success: false, error: 'Failed to store submission.' })
  }

  console.log(`\n📬 New submission [${entry.id}]`)
  console.log(`   From   : ${entry.name} <${entry.email}>`)
  console.log(`   Type   : ${entry.projectType}`)
  console.log(`   Message: ${entry.message.slice(0, 80)}${entry.message.length > 80 ? '…' : ''}\n`)

  return res.status(201).json({ success: true, message: "Message received! I'll get back to you soon." })
})

// GET /api/submissions — view all saved submissions (protected by X-Submissions-Secret header)
app.get('/api/submissions', submissionsLimiter, async (req, res) => {
  const secret = process.env.SUBMISSIONS_SECRET
  const provided = req.headers['x-submissions-secret']

  if (!secret) {
    return res.status(503).json({ error: 'Submissions endpoint is not configured on this server.' })
  }
  if (typeof provided !== 'string' || !timingSafeMatches(provided, secret)) {
    return res.status(401).json({ error: 'Unauthorized. Provide the correct secret via the X-Submissions-Secret header.' })
  }

  res.json(await readSubmissions())
})

// Health check
app.get('/api/health', (_req, res) => res.json({ status: 'ok', time: new Date().toISOString() }))

// Serve static frontend build if dist folder exists
const distPath = path.join(__dirname, '../dist')
if (fs.existsSync(distPath)) {
  app.use(express.static(distPath))
  app.get('{/*path}', (req, res) => {
    if (req.path.startsWith('/api')) {
      return res.status(404).json({ error: 'API route not found' })
    }
    res.sendFile(path.join(distPath, 'index.html'))
  })
}

// ── Start ─────────────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n🚀 Contact API running on http://localhost:${PORT}`)
  console.log(`   POST /api/contact       — submit a message`)
  console.log(`   POST /api/chat          — interact with Gemini AI`)
  console.log(`   GET  /api/submissions   — view all saved messages`)
  console.log(`   Submissions file: ${DATA_FILE}\n`)
})
