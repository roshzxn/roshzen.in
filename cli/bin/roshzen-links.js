#!/usr/bin/env node

import { Command } from 'commander'
import { createClient } from '@supabase/supabase-js'
import dotenv from 'dotenv'
import open from 'open'
import fs from 'fs'
import path from 'path'
import os from 'os'
import readline from 'readline'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
dotenv.config({ path: path.resolve(process.cwd(), '.env.local') })
dotenv.config({ path: path.resolve(process.cwd(), '.env') })
dotenv.config({ path: path.resolve(__dirname, '../../.env.local') })
dotenv.config({ path: path.resolve(__dirname, '../../.env') })

const PLACEHOLDER_PATTERNS = [
  'your-supabase-project',
  'placeholder-project',
  'your-supabase-anon-key',
  'placeholder-anon-key',
]

function normalizeEnv(value) {
  return typeof value === 'string' ? value.trim() : ''
}

const SUPABASE_URL = normalizeEnv(process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL)
const SUPABASE_ANON_KEY = normalizeEnv(process.env.VITE_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY)
const TARGET_HUB_URL = normalizeEnv(process.env.ROSHZEN_HUB_URL) || 'http://localhost:5173/links'
const SESSION_FILE = path.join(os.homedir(), '.roshzen-links-session.json')

function isValidHttpUrl(url) {
  try {
    const parsed = new URL(url)
    return parsed.protocol === 'http:' || parsed.protocol === 'https:'
  } catch {
    return false
  }
}

function stripControlChars(value) {
  let out = ''
  const str = String(value ?? '')
  for (let i = 0; i < str.length; i += 1) {
    const code = str.charCodeAt(i)
    if ((code >= 0 && code <= 31) || code === 127 || (code >= 128 && code <= 159)) {
      if (code === 10 || code === 13 || code === 9) out += ' '
      continue
    }
    out += str[i]
  }
  return out.replace(/\s+/g, ' ').trim()
}

function getSupabaseClient() {
  const hasPlaceholder =
    PLACEHOLDER_PATTERNS.some((p) => SUPABASE_URL.includes(p)) ||
    PLACEHOLDER_PATTERNS.some((p) => SUPABASE_ANON_KEY.includes(p))
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY || hasPlaceholder || !isValidHttpUrl(SUPABASE_URL)) {
    console.error('❌ Missing or invalid Supabase credentials.')
    console.error('Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY (or SUPABASE_URL / SUPABASE_ANON_KEY) in .env.local or your environment.')
    process.exit(1)
  }
  return createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
}

function isValidUrl(url) {
  try {
    const parsed = new URL(url)
    return ['http:', 'https:', 'mailto:'].includes(parsed.protocol)
  } catch {
    return false
  }
}

// Helper: Prompt text securely (works in both TTY raw mode and piped stdin)
function promptInput(query, hidden = false) {
  if (hidden && process.stdin.isTTY) {
    return new Promise((resolve) => {
      process.stdout.write(query)
      const wasRaw = Boolean(process.stdin.isRaw)
      let input = ''
      process.stdin.setRawMode(true)
      process.stdin.resume()

      const cleanup = () => {
        process.stdin.removeListener('data', onData)
        process.stdin.setRawMode(wasRaw)
        process.stdin.pause()
      }

      const onData = (buf) => {
        const str = buf.toString('utf8')
        for (const ch of str) {
          if (ch === '\r' || ch === '\n' || ch === '\u0004') {
            process.stdout.write('\n')
            cleanup()
            resolve(input.trim())
            return
          }
          if (ch === '\u0003') {
            process.stdout.write('\n')
            cleanup()
            process.exit(130)
          }
          if (ch === '\u007f' || ch === '\b') {
            if (input.length > 0) {
              input = input.slice(0, -1)
              process.stdout.write('\b \b')
            }
            continue
          }
          input += ch
          process.stdout.write('*')
        }
      }

      process.stdin.on('data', onData)
    })
  }

  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  })
  return new Promise((resolve) => {
    rl.question(query, (answer) => {
      rl.close()
      resolve(answer.trim())
    })
  })
}

// Session Helpers
function saveSession(session) {
  fs.writeFileSync(
    SESSION_FILE,
    JSON.stringify(
      {
        access_token: session.access_token,
        refresh_token: session.refresh_token,
        user: { email: session.user.email, id: session.user.id },
        expires_at: session.expires_at,
      },
      null,
      2
    ),
    { mode: 0o600 }
  )
  try {
    fs.chmodSync(SESSION_FILE, 0o600)
  } catch {
    // Ignore chmod error on platforms without POSIX modes
  }
}

function loadSession() {
  if (!fs.existsSync(SESSION_FILE)) return null
  try {
    const raw = fs.readFileSync(SESSION_FILE, 'utf8')
    return JSON.parse(raw)
  } catch {
    return null
  }
}

function clearSession() {
  if (fs.existsSync(SESSION_FILE)) {
    fs.unlinkSync(SESSION_FILE)
  }
}

function isMissingRpcError(error) {
  if (!error) return false
  const code = String(error.code || '').toUpperCase()
  const msg = String(error.message || '').toLowerCase()
  return (
    code === 'PGRST202' ||
    code === '42883' ||
    msg.includes('could not find the function') ||
    msg.includes('does not exist')
  )
}

async function verifyCliAdmin(supabase, userId) {
  if (!userId) {
    return { ok: false, error: 'Missing authenticated user ID.' }
  }

  try {
    const { data: rpcIsAdmin, error: rpcError } = await supabase.rpc('is_admin')
    if (!rpcError) {
      return rpcIsAdmin === true
        ? { ok: true, error: null }
        : { ok: false, error: 'Access denied: this account is not authorized as a RoshZen admin.' }
    }

    if (isMissingRpcError(rpcError)) {
      const { data: adminRow, error: adminErr } = await supabase
        .from('admin_users')
        .select('user_id')
        .eq('user_id', userId)
        .maybeSingle()

      if (!adminErr && adminRow?.user_id === userId) {
        return { ok: true, error: null }
      }
    }

    return { ok: false, error: rpcError.message || 'Administrator verification failed.' }
  } catch (err) {
    return { ok: false, error: err?.message || 'Administrator verification failed.' }
  }
}

async function requireAuthenticatedClient() {
  const session = loadSession()
  if (!session?.access_token || !session?.refresh_token) {
    console.error('❌ Authentication required. Please run: roshzen-links login')
    process.exit(1)
  }

  const supabase = getSupabaseClient()
  const { data, error } = await supabase.auth.setSession({
    access_token: session.access_token,
    refresh_token: session.refresh_token,
  })

  if (error || !data?.session) {
    clearSession()
    console.error('❌ Stored CLI session expired or invalid. Please log in again: roshzen-links login')
    process.exit(1)
  }

  const adminCheck = await verifyCliAdmin(supabase, data.session.user?.id)
  if (!adminCheck.ok) {
    await supabase.auth.signOut().catch(() => {})
    clearSession()
    console.error(`❌ ${adminCheck.error}`)
    process.exit(1)
  }

  saveSession(data.session)
  return { supabase, session: data.session }
}

const program = new Command()
program
  .name('roshzen-links')
  .description('RoshZen Private LinkHub CLI Command Center')
  .version('1.0.0')

// 1. COMMAND: LOGIN
program
  .command('login')
  .description('Authenticate securely with Supabase Auth')
  .action(async () => {
    const supabase = getSupabaseClient()
    console.log('\n⚡ RoshZen Private LinkHub Terminal Authentication')
    console.log('---------------------------------------------------')

    const email = await promptInput('Admin Email: ')
    const password = await promptInput('Master Password: ', true)

    if (!email || !password) {
      console.error('❌ Error: Email and password are required.')
      process.exit(1)
    }

    console.log('\nAuthenticating with Supabase...')
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (error || !data?.session) {
      console.error(`❌ Authentication failed: ${error?.message || 'Invalid credentials'}`)
      process.exit(1)
    }

    const adminCheck = await verifyCliAdmin(supabase, data.user?.id || data.session.user?.id)
    if (!adminCheck.ok) {
      await supabase.auth.signOut().catch(() => {})
      clearSession()
      console.error(`❌ ${adminCheck.error}`)
      process.exit(1)
    }

    saveSession(data.session)
    console.log(`\n✅ Login successful! Session active as [${data.user.email}]`)
    console.log(`📁 Secure token stored at: ${SESSION_FILE}\n`)
  })

// 2. COMMAND: OPEN
program
  .command('open')
  .description('Open private LinkHub in default web browser')
  .action(async () => {
    const session = loadSession()
    if (!session) {
      console.log('⚠️  No active CLI session found. Please log in first:')
      console.log('   $ roshzen-links login\n')
      process.exit(1)
    }
    if (!isValidHttpUrl(TARGET_HUB_URL)) {
      console.error(`❌ Refusing to open invalid hub URL: ${TARGET_HUB_URL}`)
      process.exit(1)
    }

    console.log(`⚡ Opening RoshZen Private LinkHub (${TARGET_HUB_URL})...`)
    try {
      await open(TARGET_HUB_URL)
      console.log('✅ Browser launched successfully.\n')
    } catch (err) {
      console.error(`❌ Failed to launch browser: ${err.message}`)
    }
  })

// 3. COMMAND: LIST
program
  .command('list')
  .description('List all registered links in terminal')
  .action(async () => {
    const supabase = getSupabaseClient()
    const session = loadSession()
    if (session?.access_token && session?.refresh_token) {
      await supabase.auth.setSession({
        access_token: session.access_token,
        refresh_token: session.refresh_token,
      }).catch(() => {})
    }

    console.log('\n⚡ Fetching RoshZen Private Links...')

    const { data: links, error } = await supabase
      .from('links')
      .select('*')
      .order('position', { ascending: true })

    if (error) {
      console.error(`❌ Failed to fetch links: ${error.message}`)
      process.exit(1)
    }

    if (!links || links.length === 0) {
      console.log('No links found.')
      return
    }

    console.log('\n' + '='.repeat(80))
    console.log('POSITION | STATUS   | TITLE                    | URL')
    console.log('='.repeat(80))

    links.forEach((l) => {
      const pos = (l.position || 0).toString().padEnd(8)
      const status = (l.is_active ? 'ACTIVE  ' : 'DISABLED').padEnd(9)
      const title = (l.title || '').padEnd(24).substring(0, 24)
      console.log(`${pos} | ${status} | ${title} | ${l.url}`)
    })

    console.log('='.repeat(80) + '\n')
  })

// 4. COMMAND: ADD
program
  .command('add <title> <url> [description]')
  .description('Add a new link card')
  .action(async (title, url, description = '') => {
    const cleanTitle = stripControlChars(title)
    const cleanDescription = stripControlChars(description)
    const cleanUrl = typeof url === 'string' ? url.trim() : ''

    if (!cleanTitle || cleanTitle.length > 120) {
      console.error('❌ Invalid title. Title must be between 1 and 120 characters.')
      process.exit(1)
    }
    if (cleanDescription.length > 300) {
      console.error('❌ Invalid description. Description must be 300 characters or fewer.')
      process.exit(1)
    }
    if (!cleanUrl || cleanUrl.length > 2048 || !isValidUrl(cleanUrl)) {
      console.error('❌ Invalid URL. Only http://, https://, and mailto: URLs are permitted.')
      process.exit(1)
    }

    const { supabase, session } = await requireAuthenticatedClient()

    console.log(`\n⚡ Adding new link card: "${cleanTitle}" -> ${cleanUrl}`)
    const { data, error } = await supabase
      .from('links')
      .insert([
        {
          user_id: session.user.id,
          title: cleanTitle,
          url: cleanUrl,
          description: cleanDescription,
          is_active: true,
          position: 99,
        },
      ])
      .select()

    if (error) {
      console.error(`❌ Failed to add link: ${error.message}`)
      process.exit(1)
    }

    console.log(`✅ Link added successfully! ID: ${data[0].id}\n`)
  })

// 5. COMMAND: REMOVE
program
  .command('remove <id>')
  .description('Delete a link by ID')
  .action(async (id) => {
    const cleanId = stripControlChars(id)
    if (!cleanId || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$|^\d+$/i.test(cleanId)) {
      console.error('❌ Invalid link ID.')
      process.exit(1)
    }

    const { supabase } = await requireAuthenticatedClient()

    console.log(`\n⚡ Deleting link ID: ${cleanId}...`)
    const { error } = await supabase.from('links').delete().eq('id', cleanId)

    if (error) {
      console.error(`❌ Failed to delete link: ${error.message}`)
      process.exit(1)
    }

    console.log('✅ Link deleted successfully.\n')
  })

// 6. COMMAND: LOGOUT
program
  .command('logout')
  .description('End CLI session and clear local tokens')
  .action(() => {
    clearSession()
    console.log('✅ Session ended. CLI logged out successfully.\n')
  })

program.parse(process.argv)
