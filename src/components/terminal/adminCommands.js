import {
  fetchProjects,
  createProject,
  updateProject,
  deleteProject,
  reorderProjects,
  fetchCustomProjectsEnabled,
  setCustomProjectsEnabled,
} from '../../private-links/lib/projectService'
import {
  fetchCertificates,
  createCertificate,
  updateCertificate,
  deleteCertificate,
  reorderCertificates,
} from '../../private-links/lib/certificateService'
import {
  getAllLinksAdmin,
  createLink,
  updateLink,
  deleteLink,
  reorderLinks,
  updateProfile,
  getAnalyticsSummary,
} from '../../private-links/lib/linkService'
import { fetchProfile } from '../../private-links/lib/supabaseService'
import {
  fetchSubmissions,
  saveSubmission,
  markSubmissionRead,
  toggleSubmissionStar,
  deleteSubmission,
  clearAllSubmissions,
} from '../../private-links/lib/submissionService'
import { supabase, isSupabaseConfigured } from '../../private-links/lib/supabaseClient'
import {
  clearLocalOverride,
  emitPortfolioDataChange,
  navigatePortfolioSection,
  setPendingAdminTab,
} from '../../utils/portfolioEvents'
import { sanitizeSafeUrl } from '../../utils/urlUtils'

const makeOutput = (type, lines) => ({ type, lines: Array.isArray(lines) ? lines : [lines] })

function computeMovedList(items, index, dir) {
  const normalizedDir = (dir || '').toLowerCase()
  let targetIdx
  if (normalizedDir === 'up') targetIdx = Math.max(0, index - 1)
  else if (normalizedDir === 'down') targetIdx = Math.min(items.length - 1, index + 1)
  else if (normalizedDir === 'top') targetIdx = 0
  else if (normalizedDir === 'bottom') targetIdx = items.length - 1
  else if (/^\d+$/.test(normalizedDir)) {
    targetIdx = Math.min(Math.max(0, parseInt(normalizedDir, 10) - 1), items.length - 1)
  } else {
    return { changed: false, invalid: true, targetIdx: index, reordered: items }
  }

  if (targetIdx === index) return { changed: false, invalid: false, targetIdx, reordered: items }
  const reordered = [...items]
  const [moved] = reordered.splice(index, 1)
  reordered.splice(targetIdx, 0, moved)
  return { changed: true, invalid: false, targetIdx, reordered }
}

const ADMIN_TABS = ['certificates', 'projects', 'links', 'inbox', 'profile', 'analytics', 'backup', 'preview']
const PORTFOLIO_SECTIONS = ['home', 'about', 'skills', 'projects', 'certificates', 'journey', 'services', 'contact']

// ─── SHELL TOKENIZER, CHAINS, FLAG PARSER & REDACTION ──────────────────────────

export function splitChainedCommands(raw) {
  const commands = []
  let current = ''
  let quote = null
  let escaped = false

  for (let i = 0; i < raw.length; i++) {
    const ch = raw[i]
    if (escaped) {
      current += ch
      escaped = false
      continue
    }
    if (ch === '\\') {
      current += ch
      escaped = true
      continue
    }
    if (quote) {
      if (ch === quote) quote = null
      current += ch
      continue
    }
    if (ch === '"' || ch === "'") {
      quote = ch
      current += ch
      continue
    }
    if (ch === '&' && raw[i + 1] === '&') {
      if (current.trim()) commands.push({ cmd: current.trim(), op: '&&' })
      current = ''
      i++
      continue
    }
    if (ch === ';') {
      if (current.trim()) commands.push({ cmd: current.trim(), op: ';' })
      current = ''
      continue
    }
    current += ch
  }
  if (current.trim()) commands.push({ cmd: current.trim(), op: null })
  return commands
}

export function tokenizeCommand(raw) {
  const tokens = []
  let current = ''
  let quote = null
  let escaped = false
  let hasToken = false

  for (let i = 0; i < raw.length; i++) {
    const ch = raw[i]
    if (escaped) {
      current += ch
      escaped = false
      hasToken = true
      continue
    }
    if (ch === '\\' && quote !== "'") {
      escaped = true
      hasToken = true
      continue
    }
    if (quote) {
      if (ch === quote) {
        quote = null
      } else {
        current += ch
      }
      hasToken = true
      continue
    }
    if (ch === '"' || ch === "'") {
      quote = ch
      hasToken = true
      continue
    }
    if (/\s/.test(ch)) {
      if (hasToken) {
        tokens.push(current)
        current = ''
        hasToken = false
      }
      continue
    }
    current += ch
    hasToken = true
  }

  if (hasToken) tokens.push(current)
  return tokens
}

export function parseFlags(tokens) {
  const positional = []
  const flags = {}

  for (let i = 0; i < tokens.length; i++) {
    const tok = tokens[i]
    if (tok.startsWith('--')) {
      const stripped = tok.slice(2)
      const eqIdx = stripped.indexOf('=')
      if (eqIdx !== -1) {
        flags[stripped.slice(0, eqIdx).toLowerCase()] = stripped.slice(eqIdx + 1)
      } else {
        const key = stripped.toLowerCase()
        const next = tokens[i + 1]
        if (next !== undefined && !next.startsWith('-')) {
          flags[key] = next
          i++
        } else {
          flags[key] = true
        }
      }
    } else if (tok.length >= 2 && tok.startsWith('-') && !/^-\d/.test(tok)) {
      const short = tok.slice(1).toLowerCase()
      const next = tokens[i + 1]
      if (['u', 'p', 't', 'e'].includes(short) && next !== undefined && !next.startsWith('-')) {
        flags[short] = next
        i++
      } else {
        for (const ch of short) flags[ch] = true
      }
    } else {
      positional.push(tok)
    }
  }

  return { positional, flags }
}

export function redactSensitiveCommand(raw) {
  const trimmed = raw.trim()
  const lower = trimmed.toLowerCase()
  if (/^(sudo\s+(?:rosh|su|login|admin)|godmode|su\s+rosh)\s+\S+/.test(lower)) {
    const tokens = tokenizeCommand(trimmed)
    const cmdPrefix = tokens[0].toLowerCase() === 'sudo' || tokens[0].toLowerCase() === 'su'
      ? `${tokens[0]} ${tokens[1]}`
      : tokens[0]
    const rest = tokens.slice(tokens[0].toLowerCase() === 'sudo' || tokens[0].toLowerCase() === 'su' ? 2 : 1)
    if (rest.length > 0 && !rest[0].startsWith('-') && !rest[0].includes('@')) {
      return `${cmdPrefix} [REDACTED]`
    }
  }
  return trimmed.replace(/(--password|-p)\s+\S+/gi, '$1 [REDACTED]')
}

// ─── SHARED HELPERS ────────────────────────────────────────────────────────────

function resolveRef(items, ref, matchKeys = ['title']) {
  if (!ref && ref !== 0) return { item: null, index: -1 }
  const str = String(ref).trim()
  if (/^\d+$/.test(str)) {
    const idx = parseInt(str, 10) - 1
    if (idx >= 0 && idx < items.length) return { item: items[idx], index: idx }
  }
  const exactIdIdx = items.findIndex((item) => String(item.id).toLowerCase() === str.toLowerCase())
  if (exactIdIdx !== -1) return { item: items[exactIdIdx], index: exactIdIdx }

  const lower = str.toLowerCase()
  const subIdx = items.findIndex((item) =>
    matchKeys.some((k) => String(item[k] || '').toLowerCase().includes(lower))
  )
  return subIdx !== -1 ? { item: items[subIdx], index: subIdx } : { item: null, index: -1 }
}

function parseBoolFlag(val, fallback) {
  if (val === undefined) return fallback
  if (typeof val === 'boolean') return val
  const s = String(val).trim().toLowerCase()
  if (['true', '1', 'yes', 'y', 'on'].includes(s)) return true
  if (['false', '0', 'no', 'n', 'off'].includes(s)) return false
  return fallback
}

function navigateSpa(targetHash) {
  if (typeof window === 'undefined') return
  window.location.hash = targetHash
}

function scrollSection(id) {
  navigatePortfolioSection(id)
  if (typeof document === 'undefined') return false
  const el = document.getElementById(id)
  if (el) {
    el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
  return true
}

const ADMIN_EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function getCandidateAdminEmails(customEmail) {
  if (customEmail && customEmail.trim()) {
    return [customEmail.trim()]
  }
  let storedEmail = null
  try {
    const raw = localStorage.getItem('roshzen_admin_email')
    if (raw && ADMIN_EMAIL_RE.test(raw.trim())) {
      storedEmail = raw.trim()
    }
  } catch {
    // ignore
  }
  const envEmail =
    typeof import.meta !== 'undefined' ? import.meta.env?.VITE_ADMIN_EMAIL?.trim() : undefined
  const validEnvEmail = envEmail && ADMIN_EMAIL_RE.test(envEmail) ? envEmail : null
  return Array.from(new Set([validEnvEmail, storedEmail].filter(Boolean)))
}

function denyNonRoot(actionLabel, rawCommand, context) {
  if (context.requestAuth) {
    const candidates = getCandidateAdminEmails()
    if (candidates.length === 0) {
      return {
        outputs: [
          makeOutput('warning', `🔒 Root privilege required to ${actionLabel}. Enter admin credentials:`),
        ],
        interaction: {
          type: 'email',
          promptLabel: '[sudo] admin email:',
          pendingCommand: rawCommand,
        },
      }
    }
    return {
      outputs: [
        makeOutput('warning', `🔒 Root privilege required to ${actionLabel}. Authenticate as 'rosh':`),
      ],
      interaction: {
        type: 'password',
        user: 'rosh',
        pendingCommand: rawCommand,
      },
    }
  }
  return {
    outputs: [
      makeOutput('error', `Permission denied: "${actionLabel}" requires root (godmode). Run "sudo rosh" first.`),
    ],
  }
}

export async function authenticateRootCredentials(password, customEmail, authLogin) {
  const candidates = getCandidateAdminEmails(customEmail)
  if (candidates.length === 0) {
    return {
      ok: false,
      missingEmail: true,
      error: 'Admin email required. Run "sudo rosh" interactively or pass -u <email>.',
    }
  }

  let lastErr = null
  for (const email of candidates) {
    try {
      if (typeof authLogin === 'function') {
        const res = await authLogin(email, password)
        if (res?.user) return { ok: true, email: res.user.email || email }
      }
    } catch (err) {
      lastErr = err
    }
  }
  return { ok: false, error: lastErr?.message || 'Incorrect password' }
}

export function getGodmodeBanner(email) {
  return [
    makeOutput('success', [
      '⚡ [GODMODE ACTIVATED] AUTHENTICATED AS ROOT',
      '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━',
      `❯ Identity      : rosh (uid=0(root) gid=0(root) groups=0(root),roshzen-admin)`,
      `❯ Auth Account  : ${email || 'Authenticated Admin'}`,
      `❯ Live Sync Bus : Portfolio UI + Supabase + Admin CMS synchronized`,
      '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━',
      'Type "godhelp" for full Root CLI controls, "admin gui" for Web CMS, or "exit" to drop root.',
    ]),
  ]
}

// ─── GODMODE COMMAND REFERENCE ─────────────────────────────────────────────────

function renderGodHelp() {
  return [
    makeOutput('header', '⚡ ROSH GODMODE ROOT SHELL — COMPLETE CONTROL REFERENCE'),
    makeOutput('output', [
      '──────────────────────────────────────────────────────────────────────',
      '🔐 SESSION & ADMIN UI',
      '  sudo rosh | godmode        Enter root shell (supports inline: sudo <cmd>)',
      '  admin gui [tab]            Launch Admin Web UI (projects|certs|links|inbox|profile|analytics|backup)',
      '  nav <section|route>        Jump to section (home, about, projects...) or route (#links, #admin)',
      '  exit | logout | sudo -k    Drop root prompt (exit) or clear admin session (logout)',
      '',
      '📦 PROJECTS MANAGER (Live Synced with #projects)',
      '  proj ls [--custom|--default]              List all projects with ID & flags',
      '  proj show <#|name>                        Inspect full project details',
      '  proj custom <on|off|toggle|status>        Toggle Custom Projects master visibility',
      '  proj add                                  Launch interactive add wizard (or use --title --idea --stack ...)',
      '  proj edit <#|name> [--title ... --live ...] Edit fields directly',
      '  proj toggle|enable|disable <#|name>       Toggle active visibility',
      '  proj mv <#> <up|down|pos>                 Reorder position',
      '  proj rm <#|name> [-f]                     Delete project (prompts confirmation unless -f)',
      '',
      '🏆 CERTIFICATES MANAGER (Live Synced with #certificates)',
      '  certs ls | show <#|name>                  Inspect certificates',
      '  certs add                                 Interactive add wizard (or --title --issuer --date ...)',
      '  certs edit <#|name> [--title ...]         Update fields',
      '  certs toggle <#|name> | feature <#|name>  Toggle Active / Featured status',
      '  certs mv <#> <up|down> | rm <#> [-f]      Reorder or delete certificate',
      '',
      '🔗 LINKHUB MANAGER (Live Synced with /links)',
      '  link ls | open [#]                        List cards or launch LinkHub/URL',
      '  link add                                  Interactive add wizard (or --title --url --desc ...)',
      '  link edit <#> [...] | toggle <#>          Edit or toggle LinkHub card visibility',
      '  link mv <#> <up|down> | rm <#> [-f]       Reorder or remove card',
      '',
      '📬 INBOX, PROFILE, ANALYTICS & BACKUPS',
      '  inbox ls [--unread|--starred]             View incoming contact inquiries',
      '  inbox read <#> | star <#> | reply <#>     Read full message, star, or open mailto reply',
      '  inbox rm <#> [-f] | clear [-f]            Delete message or clear inbox',
      '  profile show | set [--name --bio ...]     View or edit profile branding',
      '  analytics | db status                     Live click stats & Supabase/local status',
      '  backup export | show [scope] | reset [-f] Download JSON backup, inspect data, or reset seeds',
      '  ui <crt|matrix|sound|fullscreen> <on|off> Control visuals & audio',
      '──────────────────────────────────────────────────────────────────────',
    ]),
  ]
}

// ─── ENTITY SUB-HANDLERS ───────────────────────────────────────────────────────

async function handleProjectAdmin(subCmd, rawArgs, context) {
  const { positional, flags } = parseFlags(rawArgs)
  const action = (subCmd || 'ls').toLowerCase()

  const projects = await fetchProjects()

  if (action === 'ls' || action === 'list') {
    const customEnabled = await fetchCustomProjectsEnabled()
    let filtered = projects
    if (flags.custom) filtered = projects.filter((p) => p.is_custom)
    if (flags.default) filtered = projects.filter((p) => !p.is_custom)
    if (flags.active) filtered = projects.filter((p) => p.is_active !== false)

    const lines = [
      `📦 PROJECTS REGISTRY (${filtered.length}/${projects.length}) — Custom Display: ${customEnabled ? 'ON (Visible)' : 'OFF (Defaults Only)'}`,
      '──────────────────────────────────────────────────────────────────────',
      ...filtered.map((p) => {
        const realIdx = projects.findIndex((item) => item.id === p.id) + 1
        const typeBadge = p.is_custom ? '[Custom]' : '[Default]'
        const visBadge = p.is_active !== false ? 'ACTIVE' : 'HIDDEN'
        const effectiveHidden = !customEnabled && p.is_custom ? ' (Masked by master toggle)' : ''
        return `  ${String(realIdx).padStart(2, '0')}. ${p.title}  ${typeBadge} [${visBadge}]${effectiveHidden}\n      Stack: ${(p.stack || []).join(', ')}`
      }),
    ]
    return { outputs: [makeOutput('output', lines)] }
  }

  if (action === 'show' || action === 'view' || action === 'info') {
    const target = positional.join(' ')
    if (!target) return { outputs: [makeOutput('error', 'Usage: proj show <# | name>')] }
    const { item, index } = resolveRef(projects, target)
    if (!item) return { outputs: [makeOutput('error', `Project "${target}" not found.`)] }
    return {
      outputs: [
        makeOutput('output', [
          `📌 [#${index + 1}] ${item.title} (${item.id})`,
          `   Type     : ${item.is_custom ? 'Custom' : 'Default'} | Visibility: ${item.is_active !== false ? 'Active' : 'Disabled'}`,
          `   Idea     : ${item.idea}`,
          `   Stack    : ${(item.stack || []).join(', ') || '—'}`,
          `   Features : ${(item.features || []).join(', ') || '—'}`,
          `   GitHub   : ${item.github || '—'}`,
          `   Live/Rel : ${item.live || '—'}`,
        ]),
      ],
    }
  }

  if (action === 'custom') {
    const arg = (positional[0] || 'status').toLowerCase()
    const current = await fetchCustomProjectsEnabled()
    if (arg === 'status') {
      return {
        outputs: [
          makeOutput(
            'output',
            `🎛 Custom Projects Master Display is currently: ${current ? 'ENABLED (Visible)' : 'DISABLED (Defaults Only)'}`
          ),
        ],
      }
    }
    if (!context.isRoot) return denyNonRoot('toggle custom project display', context.rawCommand, { ...context, requestAuth: true })
    const nextVal = arg === 'toggle' ? !current : parseBoolFlag(arg, !current)
    await setCustomProjectsEnabled(nextVal)
    return {
      outputs: [
        makeOutput(
          'success',
          `✓ Custom Projects Display set to: ${nextVal ? 'ENABLED (Custom projects visible on #projects)' : 'DISABLED (Defaults only on #projects)'}`
        ),
      ],
    }
  }

  // Remaining actions require root
  if (!context.isRoot) {
    return denyNonRoot(`modify projects (${action})`, context.rawCommand, { ...context, requestAuth: true })
  }

  if (action === 'add' || action === 'new' || action === 'create') {
    if (!flags.title) {
      return {
        outputs: [makeOutput('output', '🛠 Starting interactive Project Wizard (Ctrl+C or Esc to cancel)...')],
        interaction: {
          type: 'wizard',
          wizardId: 'proj-add',
          stepIndex: 0,
          data: { is_active: true, position: projects.length + 1 },
          steps: [
            { key: 'title', label: '[wizard 1/7] Project Title', required: true },
            { key: 'idea', label: '[wizard 2/7] Summary / Idea', required: true },
            { key: 'stack', label: '[wizard 3/7] Tech Stack (comma-separated)', defaultValue: 'React, Tailwind CSS' },
            { key: 'features', label: '[wizard 4/7] Key Features (comma-separated)', defaultValue: '' },
            { key: 'github', label: '[wizard 5/7] GitHub URL (enter to skip)', defaultValue: '' },
            { key: 'live', label: '[wizard 6/7] Live / Release URL (enter to skip)', defaultValue: '' },
            { key: 'is_custom', label: '[wizard 7/7] Mark as Custom project? (Y/n)', defaultValue: 'yes', parse: 'bool' },
          ],
        },
      }
    }

    const created = await createProject({
      title: String(flags.title),
      idea: String(flags.idea || 'Added via RoshZen Godmode Terminal'),
      stack: String(flags.stack || ''),
      features: String(flags.features || ''),
      github: String(flags.github || ''),
      live: String(flags.live || ''),
      is_active: parseBoolFlag(flags.active, true),
      is_custom: flags.default ? false : parseBoolFlag(flags.custom, true),
      position: projects.length + 1,
    })
    return {
      outputs: [makeOutput('success', `✓ Project created & synced: "${created.title}" [${created.is_custom ? 'Custom' : 'Default'}]`)],
    }
  }

  const ref = positional[0]
  if (['edit', 'update'].includes(action)) {
    if (!ref) return { outputs: [makeOutput('error', 'Usage: proj edit <#|name> --title "..." --idea "..." --stack "..." --github "..." --live "..."')] }
    const { item } = resolveRef(projects, ref)
    if (!item) return { outputs: [makeOutput('error', `Project "${ref}" not found.`)] }
    const updates = {}
    if (flags.title !== undefined) updates.title = String(flags.title)
    if (flags.idea !== undefined) updates.idea = String(flags.idea)
    if (flags.stack !== undefined) updates.stack = String(flags.stack)
    if (flags.features !== undefined) updates.features = String(flags.features)
    if (flags.github !== undefined) updates.github = String(flags.github)
    if (flags.live !== undefined) updates.live = String(flags.live)
    if (flags.active !== undefined) updates.is_active = parseBoolFlag(flags.active, item.is_active)
    if (flags.custom !== undefined) updates.is_custom = parseBoolFlag(flags.custom, item.is_custom)
    if (Object.keys(updates).length === 0) {
      return { outputs: [makeOutput('warning', 'No update flags specified (--title, --idea, --stack, --features, --github, --live, --active, --custom).')] }
    }
    const updated = await updateProject(item.id, updates)
    return { outputs: [makeOutput('success', `✓ Updated project "${updated.title}".`)] }
  }

  if (['toggle', 'enable', 'disable'].includes(action)) {
    if (!ref) return { outputs: [makeOutput('error', `Usage: proj ${action} <#|name>`)] }
    const { item } = resolveRef(projects, ref)
    if (!item) return { outputs: [makeOutput('error', `Project "${ref}" not found.`)] }
    const nextActive = action === 'enable' ? true : action === 'disable' ? false : !item.is_active
    const updated = await updateProject(item.id, { is_active: nextActive })
    return {
      outputs: [makeOutput('success', `✓ "${updated.title}" is now ${updated.is_active ? 'ACTIVE (Visible)' : 'DISABLED (Hidden)'}.`)],
    }
  }

  if (action === 'mv' || action === 'move') {
    const dir = (positional[1] || '').toLowerCase()
    if (!ref || !dir) return { outputs: [makeOutput('error', 'Usage: proj mv <#|name> <up|down|top|bottom|pos>')] }
    const { item, index } = resolveRef(projects, ref)
    if (!item) return { outputs: [makeOutput('error', `Project "${ref}" not found.`)] }

    const movedRes = computeMovedList(projects, index, dir)
    if (movedRes.invalid) {
      return { outputs: [makeOutput('error', `Invalid move direction "${dir}". Use: up, down, top, bottom, or position number.`)] }
    }
    if (!movedRes.changed) return { outputs: [makeOutput('output', `"${item.title}" is already at position #${index + 1}.`)] }
    await reorderProjects(movedRes.reordered)
    return { outputs: [makeOutput('success', `✓ Moved "${item.title}" from #${index + 1} to #${movedRes.targetIdx + 1}.`)] }
  }

  if (action === 'rm' || action === 'delete' || action === 'del') {
    if (!ref) return { outputs: [makeOutput('error', 'Usage: proj rm <#|name> [-f]')] }
    const { item } = resolveRef(projects, ref)
    if (!item) return { outputs: [makeOutput('error', `Project "${ref}" not found.`)] }

    if (!flags.f && !flags.force && !flags.y && !flags.yes) {
      return {
        outputs: [makeOutput('warning', `⚠ Permanent delete requested for project "${item.title}" (${item.id}).`)],
        interaction: {
          type: 'confirm',
          promptLabel: `Confirm delete "${item.title}"? [y/N]:`,
          confirmAction: { kind: 'delete-project', id: item.id, label: item.title },
        },
      }
    }
    await deleteProject(item.id)
    return { outputs: [makeOutput('success', `✓ Deleted project "${item.title}".`)] }
  }

  return { outputs: [makeOutput('error', `Unknown proj subcommand "${action}". Run "godhelp".`)] }
}

async function handleCertsAdmin(subCmd, rawArgs, context) {
  const { positional, flags } = parseFlags(rawArgs)
  const action = (subCmd || 'ls').toLowerCase()
  const certs = await fetchCertificates()

  if (action === 'ls' || action === 'list') {
    if (certs.length === 0) {
      return { outputs: [makeOutput('output', '🏆 No certificates added yet. Use "certs add" as root to add one.')] }
    }
    return {
      outputs: [
        makeOutput('output', [
          `🏆 CERTIFICATES REGISTRY (${certs.length})`,
          '──────────────────────────────────────────────────────────────────────',
          ...certs.map((c, idx) =>
            `  ${String(idx + 1).padStart(2, '0')}. ${c.title} — ${c.issuer} (${c.date || 'N/A'}) [${c.is_active ? 'ACTIVE' : 'HIDDEN'}]${c.featured ? ' ★ FEATURED' : ''}`
          ),
        ]),
      ],
    }
  }

  if (action === 'show' || action === 'info') {
    const target = positional.join(' ')
    const { item, index } = resolveRef(certs, target, ['title', 'issuer'])
    if (!item) return { outputs: [makeOutput('error', `Certificate "${target}" not found.`)] }
    return {
      outputs: [
        makeOutput('output', [
          `🏆 [#${index + 1}] ${item.title} (${item.id})`,
          `   Issuer     : ${item.issuer} | Date: ${item.date || '—'}`,
          `   Credential : ${item.credentialId || '—'}`,
          `   Status     : ${item.is_active ? 'Active' : 'Disabled'} | Featured: ${item.featured ? 'Yes' : 'No'}`,
          `   Skills     : ${(item.skills || []).join(', ') || '—'}`,
          `   About      : ${item.about || '—'}`,
          `   View URL   : ${item.viewUrl || '—'}`,
          `   Verify URL : ${item.verifyUrl || '—'}`,
        ]),
      ],
    }
  }

  if (!context.isRoot) {
    return denyNonRoot(`manage certificates (${action})`, context.rawCommand, { ...context, requestAuth: true })
  }

  if (action === 'add' || action === 'new') {
    if (!flags.title) {
      return {
        outputs: [makeOutput('output', '🏆 Starting Certificate Wizard (Ctrl+C or Esc to cancel)...')],
        interaction: {
          type: 'wizard',
          wizardId: 'certs-add',
          stepIndex: 0,
          data: { is_active: true, position: certs.length + 1 },
          steps: [
            { key: 'title', label: '[wizard 1/8] Certificate Title', required: true },
            { key: 'issuer', label: '[wizard 2/8] Issuing Organization', required: true },
            { key: 'date', label: '[wizard 3/8] Issue Date (e.g. Nov 2026)', defaultValue: new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) },
            { key: 'credentialId', label: '[wizard 4/8] Credential ID (optional)', defaultValue: '' },
            { key: 'skills', label: '[wizard 5/8] Skills (comma-separated)', defaultValue: '' },
            { key: 'about', label: '[wizard 6/8] Description / Summary', defaultValue: '' },
            { key: 'viewUrl', label: '[wizard 7/8] View / Image URL (optional)', defaultValue: '' },
            { key: 'verifyUrl', label: '[wizard 8/8] Verify URL (optional)', defaultValue: '' },
          ],
        },
      }
    }

    const created = await createCertificate({
      title: String(flags.title),
      issuer: String(flags.issuer || 'Verified Issuer'),
      date: String(flags.date || new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })),
      credentialId: String(flags.id || flags.credential || ''),
      about: String(flags.about || ''),
      skills: String(flags.skills || ''),
      certificateImage: String(flags.image || flags.view || ''),
      viewUrl: String(flags.view || flags.image || ''),
      verifyUrl: String(flags.verify || ''),
      featured: parseBoolFlag(flags.featured, false),
      is_active: parseBoolFlag(flags.active, true),
      position: certs.length + 1,
    })
    return { outputs: [makeOutput('success', `✓ Certificate added: "${created.title}" (${created.issuer})`)] }
  }

  const ref = positional[0]
  if (action === 'edit' || action === 'update') {
    const { item } = resolveRef(certs, ref, ['title', 'issuer'])
    if (!item) return { outputs: [makeOutput('error', `Certificate "${ref}" not found.`)] }
    const updates = {}
    if (flags.title !== undefined) updates.title = String(flags.title)
    if (flags.issuer !== undefined) updates.issuer = String(flags.issuer)
    if (flags.date !== undefined) updates.date = String(flags.date)
    if (flags.id !== undefined) updates.credentialId = String(flags.id)
    if (flags.about !== undefined) updates.about = String(flags.about)
    if (flags.skills !== undefined) updates.skills = String(flags.skills)
    if (flags.view !== undefined) updates.viewUrl = String(flags.view)
    if (flags.verify !== undefined) updates.verifyUrl = String(flags.verify)
    if (flags.image !== undefined) updates.certificateImage = String(flags.image)
    if (flags.featured !== undefined) updates.featured = parseBoolFlag(flags.featured, item.featured)
    if (flags.active !== undefined) updates.is_active = parseBoolFlag(flags.active, item.is_active)
    const updated = await updateCertificate(item.id, updates)
    return { outputs: [makeOutput('success', `✓ Updated certificate "${updated.title}".`)] }
  }

  if (['toggle', 'enable', 'disable', 'feature'].includes(action)) {
    const { item } = resolveRef(certs, ref, ['title', 'issuer'])
    if (!item) return { outputs: [makeOutput('error', `Certificate "${ref}" not found.`)] }
    if (action === 'feature') {
      const updated = await updateCertificate(item.id, { featured: !item.featured })
      return { outputs: [makeOutput('success', `✓ "${updated.title}" featured: ${updated.featured ? 'YES' : 'NO'}.`)] }
    }
    const nextActive = action === 'enable' ? true : action === 'disable' ? false : !item.is_active
    const updated = await updateCertificate(item.id, { is_active: nextActive })
    return { outputs: [makeOutput('success', `✓ "${updated.title}" is now ${updated.is_active ? 'ACTIVE' : 'HIDDEN'}.`)] }
  }

  if (action === 'mv' || action === 'move') {
    const dir = (positional[1] || '').toLowerCase()
    if (!ref || !dir) return { outputs: [makeOutput('error', 'Usage: certs mv <#|name> <up|down|top|bottom|pos>')] }
    const { item, index } = resolveRef(certs, ref, ['title', 'issuer'])
    if (!item) return { outputs: [makeOutput('error', `Certificate "${ref}" not found.`)] }
    const movedRes = computeMovedList(certs, index, dir)
    if (movedRes.invalid) {
      return { outputs: [makeOutput('error', `Invalid move direction "${dir}". Use: up, down, top, bottom, or position number.`)] }
    }
    if (!movedRes.changed) return { outputs: [makeOutput('output', `"${item.title}" is already at position #${index + 1}.`)] }
    await reorderCertificates(movedRes.reordered)
    return { outputs: [makeOutput('success', `✓ Reordered "${item.title}" to #${movedRes.targetIdx + 1}.`)] }
  }

  if (action === 'rm' || action === 'delete') {
    const { item } = resolveRef(certs, ref, ['title', 'issuer'])
    if (!item) return { outputs: [makeOutput('error', `Certificate "${ref}" not found.`)] }
    if (!flags.f && !flags.force && !flags.y && !flags.yes) {
      return {
        outputs: [makeOutput('warning', `⚠ Permanent delete requested for certificate "${item.title}".`)],
        interaction: {
          type: 'confirm',
          promptLabel: `Confirm delete "${item.title}"? [y/N]:`,
          confirmAction: { kind: 'delete-cert', id: item.id, label: item.title },
        },
      }
    }
    await deleteCertificate(item.id)
    return { outputs: [makeOutput('success', `✓ Deleted certificate "${item.title}".`)] }
  }

  return { outputs: [makeOutput('error', `Unknown certs subcommand "${action}". Run "godhelp".`)] }
}

async function handleLinksAdmin(subCmd, rawArgs, context) {
  const { positional, flags } = parseFlags(rawArgs)
  const action = (subCmd || 'ls').toLowerCase()
  const links = await getAllLinksAdmin()

  if (action === 'open') {
    const target = positional[0]
    if (!target) {
      navigateSpa('#links')
      return { outputs: [makeOutput('success', '⚡ Opening LinkHub (/ #links)...')] }
    }
    const { item } = resolveRef(links, target)
    if (!item) return { outputs: [makeOutput('error', `Link "${target}" not found.`)] }
    const safeUrl = sanitizeSafeUrl(item.url)
    if (!safeUrl) return { outputs: [makeOutput('error', `Refusing to open unsafe URL for "${item.title}".`)] }
    window.open(safeUrl, '_blank', 'noopener,noreferrer')
    return { outputs: [makeOutput('success', `⚡ Opened "${item.title}": ${safeUrl}`)] }
  }

  if (action === 'ls' || action === 'list') {
    return {
      outputs: [
        makeOutput('output', [
          `🔗 LINKHUB CARDS (${links.length})`,
          '──────────────────────────────────────────────────────────────────────',
          ...links.map((l, idx) =>
            `  ${String(idx + 1).padStart(2, '0')}. ${l.title} [${l.is_active ? 'ACTIVE' : 'HIDDEN'}] (${l.platform})\n      URL: ${l.url}`
          ),
        ]),
      ],
    }
  }

  if (!context.isRoot) {
    return denyNonRoot(`modify links (${action})`, context.rawCommand, { ...context, requestAuth: true })
  }

  if (action === 'add' || action === 'new') {
    if (!flags.title || !flags.url) {
      return {
        outputs: [makeOutput('output', '🔗 Starting LinkHub Wizard (Ctrl+C or Esc to cancel)...')],
        interaction: {
          type: 'wizard',
          wizardId: 'link-add',
          stepIndex: 0,
          data: { is_active: true, position: links.length + 1 },
          steps: [
            { key: 'title', label: '[wizard 1/5] Link Card Title', required: true },
            { key: 'url', label: '[wizard 2/5] Destination URL (https://...)', required: true },
            { key: 'description', label: '[wizard 3/5] Short Description', defaultValue: '' },
            { key: 'platform', label: '[wizard 4/5] Platform (web/github/linkedin/youtube)', defaultValue: 'web' },
            { key: 'color', label: '[wizard 5/5] Accent Hex Color', defaultValue: '#ef4444' },
          ],
        },
      }
    }
    const created = await createLink({
      title: String(flags.title),
      url: String(flags.url),
      description: String(flags.desc || flags.description || ''),
      platform: String(flags.platform || 'web'),
      iconName: String(flags.icon || 'Globe'),
      color: String(flags.color || '#ef4444'),
      is_active: parseBoolFlag(flags.active, true),
      position: links.length + 1,
    })
    return { outputs: [makeOutput('success', `✓ Link card created: "${created.title}" -> ${created.url}`)] }
  }

  const ref = positional[0]
  if (action === 'edit' || action === 'update') {
    const { item } = resolveRef(links, ref)
    if (!item) return { outputs: [makeOutput('error', `Link "${ref}" not found.`)] }
    const updates = {}
    if (flags.title !== undefined) updates.title = String(flags.title)
    if (flags.url !== undefined) updates.url = String(flags.url)
    if (flags.desc !== undefined || flags.description !== undefined) updates.description = String(flags.desc || flags.description)
    if (flags.platform !== undefined) updates.platform = String(flags.platform)
    if (flags.color !== undefined) updates.color = String(flags.color)
    if (flags.active !== undefined) updates.is_active = parseBoolFlag(flags.active, item.is_active)
    const updated = await updateLink(item.id, updates)
    return { outputs: [makeOutput('success', `✓ Updated link "${updated.title}".`)] }
  }

  if (['toggle', 'enable', 'disable'].includes(action)) {
    const { item } = resolveRef(links, ref)
    if (!item) return { outputs: [makeOutput('error', `Link "${ref}" not found.`)] }
    const nextActive = action === 'enable' ? true : action === 'disable' ? false : !item.is_active
    const updated = await updateLink(item.id, { is_active: nextActive })
    return { outputs: [makeOutput('success', `✓ Link "${updated.title}" is now ${updated.is_active ? 'ACTIVE' : 'HIDDEN'}.`)] }
  }

  if (action === 'mv' || action === 'move') {
    const dir = (positional[1] || '').toLowerCase()
    if (!ref || !dir) return { outputs: [makeOutput('error', 'Usage: link mv <#|name> <up|down|top|bottom|pos>')] }
    const { item, index } = resolveRef(links, ref)
    if (!item) return { outputs: [makeOutput('error', `Link "${ref}" not found.`)] }
    const movedRes = computeMovedList(links, index, dir)
    if (movedRes.invalid) {
      return { outputs: [makeOutput('error', `Invalid move direction "${dir}". Use: up, down, top, bottom, or position number.`)] }
    }
    if (!movedRes.changed) return { outputs: [makeOutput('output', `Link "${item.title}" is already at position #${index + 1}.`)] }
    await reorderLinks(movedRes.reordered)
    return { outputs: [makeOutput('success', `✓ Moved link "${item.title}" to #${movedRes.targetIdx + 1}.`)] }
  }

  if (action === 'rm' || action === 'delete') {
    const { item } = resolveRef(links, ref)
    if (!item) return { outputs: [makeOutput('error', `Link "${ref}" not found.`)] }
    if (!flags.f && !flags.force && !flags.y && !flags.yes) {
      return {
        outputs: [makeOutput('warning', `⚠ Delete requested for link "${item.title}".`)],
        interaction: {
          type: 'confirm',
          promptLabel: `Confirm delete link "${item.title}"? [y/N]:`,
          confirmAction: { kind: 'delete-link', id: item.id, label: item.title },
        },
      }
    }
    await deleteLink(item.id)
    return { outputs: [makeOutput('success', `✓ Deleted link "${item.title}".`)] }
  }

  return { outputs: [makeOutput('error', `Unknown link subcommand "${action}".`)] }
}

async function handleInboxAdmin(subCmd, rawArgs, context) {
  const { positional, flags } = parseFlags(rawArgs)
  const action = (subCmd || 'ls').toLowerCase()

  if (action === 'send' || action === 'compose') {
    if (flags.name && flags.email && flags.message) {
      const saved = await saveSubmission({
        name: String(flags.name),
        email: String(flags.email),
        projectType: String(flags.type || 'CLI Inquiry'),
        message: String(flags.message),
      })
      return { outputs: [makeOutput('success', `✓ Inquiry submitted & logged (id: ${saved.id}).`)] }
    }
    return {
      outputs: [makeOutput('output', '✉ Starting Contact Inquiry Wizard (Ctrl+C or Esc to cancel)...')],
      interaction: {
        type: 'wizard',
        wizardId: 'inbox-send',
        stepIndex: 0,
        data: {},
        steps: [
          { key: 'name', label: '[wizard 1/4] Your Name', required: true },
          { key: 'email', label: '[wizard 2/4] Your Email', required: true },
          { key: 'projectType', label: '[wizard 3/4] Topic / Project Type', defaultValue: 'Portfolio Inquiry' },
          { key: 'message', label: '[wizard 4/4] Message', required: true },
        ],
      },
    }
  }

  if (!context.isRoot) {
    return denyNonRoot(`access inbox (${action})`, context.rawCommand, { ...context, requestAuth: true })
  }

  const inbox = await fetchSubmissions()

  if (action === 'ls' || action === 'list') {
    let filtered = inbox
    if (flags.unread) filtered = inbox.filter((m) => !m.isRead)
    if (flags.starred) filtered = inbox.filter((m) => m.starred)

    if (filtered.length === 0) {
      return { outputs: [makeOutput('output', '📬 Inbox is empty for the current filter.')] }
    }
    return {
      outputs: [
        makeOutput('output', [
          `📬 CONTACT INBOX (${filtered.length} shown / ${inbox.filter((m) => !m.isRead).length} unread)`,
          '──────────────────────────────────────────────────────────────────────',
          ...filtered.map((m) => {
            const realIdx = inbox.findIndex((x) => x.id === m.id) + 1
            const status = !m.isRead ? '● NEW' : '  read'
            const star = m.starred ? '★' : ' '
            return `  ${String(realIdx).padStart(2, '0')}. [${status}] ${star} ${m.name} <${m.email}> (${m.projectType})\n      "${String(m.message || '').slice(0, 80)}${String(m.message || '').length > 80 ? '...' : ''}"`
          }),
        ]),
      ],
    }
  }

  const ref = positional[0]
  if (action === 'read' || action === 'view' || action === 'show') {
    const { item } = resolveRef(inbox, ref, ['name', 'email', 'projectType'])
    if (!item) return { outputs: [makeOutput('error', `Inquiry "${ref}" not found.`)] }
    if (!item.isRead) await markSubmissionRead(item.id, true)
    return {
      outputs: [
        makeOutput('output', [
          `✉ FROM: ${item.name} <${item.email}>`,
          `   Topic    : ${item.projectType} | Received: ${new Date(item.receivedAt).toLocaleString()}`,
          `   Starred  : ${item.starred ? 'Yes' : 'No'} | Status: Marked Read`,
          '──────────────────────────────────────────────────────────────────────',
          item.message,
        ]),
      ],
    }
  }

  if (action === 'unread') {
    const { item } = resolveRef(inbox, ref, ['name', 'email'])
    if (!item) return { outputs: [makeOutput('error', `Inquiry "${ref}" not found.`)] }
    await markSubmissionRead(item.id, false)
    return { outputs: [makeOutput('success', `✓ Marked "${item.name}" as UNREAD.`)] }
  }

  if (action === 'star') {
    const { item } = resolveRef(inbox, ref, ['name', 'email'])
    if (!item) return { outputs: [makeOutput('error', `Inquiry "${ref}" not found.`)] }
    await toggleSubmissionStar(item.id)
    return { outputs: [makeOutput('success', `✓ Toggled star on "${item.name}".`)] }
  }

  if (action === 'reply') {
    const { item } = resolveRef(inbox, ref, ['name', 'email'])
    if (!item) return { outputs: [makeOutput('error', `Inquiry "${ref}" not found.`)] }
    const subject = encodeURIComponent(`Regarding your inquiry: ${item.projectType}`)
    window.open(`mailto:${item.email}?subject=${subject}`, '_blank', 'noopener,noreferrer')
    return { outputs: [makeOutput('success', `✉ Opening mail client for ${item.email}...`)] }
  }

  if (action === 'rm' || action === 'delete') {
    const { item } = resolveRef(inbox, ref, ['name', 'email'])
    if (!item) return { outputs: [makeOutput('error', `Inquiry "${ref}" not found.`)] }
    if (!flags.f && !flags.force && !flags.y && !flags.yes) {
      return {
        outputs: [makeOutput('warning', `⚠ Delete inquiry from "${item.name}"?`)],
        interaction: {
          type: 'confirm',
          promptLabel: `Confirm delete inquiry from "${item.name}"? [y/N]:`,
          confirmAction: { kind: 'delete-inquiry', id: item.id, label: item.name },
        },
      }
    }
    await deleteSubmission(item.id)
    return { outputs: [makeOutput('success', `✓ Deleted inquiry from "${item.name}".`)] }
  }

  if (action === 'clear') {
    if (!flags.f && !flags.force && !flags.y && !flags.yes) {
      return {
        outputs: [makeOutput('warning', '⚠ This will wipe all contact inquiries from local inbox!')],
        interaction: {
          type: 'confirm',
          promptLabel: 'Clear ALL inquiries? [y/N]:',
          confirmAction: { kind: 'clear-inbox', label: 'all inquiries' },
        },
      }
    }
    await clearAllSubmissions()
    return { outputs: [makeOutput('success', '✓ Inbox cleared.')] }
  }

  return { outputs: [makeOutput('error', `Unknown inbox subcommand "${action}".`)] }
}

async function handleProfileAdmin(subCmd, rawArgs, context) {
  const { flags } = parseFlags(rawArgs)
  const action = (subCmd || 'show').toLowerCase()
  const profile = await fetchProfile()

  if (action === 'show' || action === 'info' || action === 'get') {
    return {
      outputs: [
        makeOutput('output', [
          '👤 ROSHZEN LINKHUB / ADMIN PROFILE',
          '──────────────────────────────────────────────────────────────────────',
          `  Name       : ${profile.name}`,
          `  Username   : ${profile.username}`,
          `  Bio        : ${profile.bio}`,
          `  Avatar URL : ${profile.avatarUrl}`,
          `  Theme      : ${profile.theme}`,
        ]),
      ],
    }
  }

  if (action === 'set' || action === 'edit' || action === 'update') {
    if (!context.isRoot) {
      return denyNonRoot('update profile settings', context.rawCommand, { ...context, requestAuth: true })
    }
    const updates = {}
    if (flags.name !== undefined) updates.name = String(flags.name)
    if (flags.username !== undefined) updates.username = String(flags.username)
    if (flags.bio !== undefined) updates.bio = String(flags.bio)
    if (flags.avatar !== undefined) updates.avatarUrl = String(flags.avatar)
    if (Object.keys(updates).length === 0) {
      return { outputs: [makeOutput('warning', 'Provide flags: profile set --name "..." --username "..." --bio "..." --avatar "..."')] }
    }
    const saved = await updateProfile(updates)
    return { outputs: [makeOutput('success', `✓ Profile updated (${saved.name} / ${saved.username}).`)] }
  }

  return { outputs: [makeOutput('error', 'Usage: profile show | profile set --name "..." --bio "..."')] }
}

async function handleBackupAndSystem(cmd, subCmd, rawArgs, context) {
  const { positional, flags } = parseFlags(rawArgs)

  if (cmd === 'analytics' || (cmd === 'stats' && flags.admin)) {
    const [links, projects, certs, inbox, analytics] = await Promise.all([
      getAllLinksAdmin(),
      fetchProjects(),
      fetchCertificates(),
      fetchSubmissions(),
      getAnalyticsSummary(),
    ])
    const bars = links.map((l) => {
      const count = analytics.linkCounts[l.id] || 0
      const pct = analytics.totalClicks > 0 ? Math.round((count / analytics.totalClicks) * 100) : 0
      const bar = '█'.repeat(Math.round(pct / 10)) + '░'.repeat(10 - Math.round(pct / 10))
      return `  ${l.title.slice(0, 22).padEnd(22)} [${bar}] ${count} (${pct}%)`
    })

    return {
      outputs: [
        makeOutput('output', [
          '📊 ROSHZEN LIVE TELEMETRY & CMS ANALYTICS',
          '──────────────────────────────────────────────────────────────────────',
          `  Total Link Clicks   : ${analytics.totalClicks}`,
          `  Projects (Active)   : ${projects.filter((p) => p.is_active !== false).length} / ${projects.length}`,
          `  Certificates        : ${certs.filter((c) => c.is_active !== false).length} / ${certs.length}`,
          `  Inbox Inquiries     : ${inbox.length} (${inbox.filter((m) => !m.isRead).length} unread)`,
          '',
          '  Link Engagement:',
          ...bars,
        ]),
      ],
    }
  }

  if (cmd === 'db' || cmd === 'supabase') {
    const customEnabled = await fetchCustomProjectsEnabled()
    let supaUserEmail = 'None (Not signed into Supabase JWT)'
    if (supabase) {
      try {
        const { data } = await supabase.auth.getUser()
        if (data?.user?.email) supaUserEmail = data.user.email
      } catch {
        // ignore
      }
    }
    return {
      outputs: [
        makeOutput('output', [
          '🗄 DATABASE & SYNC DIAGNOSTICS',
          '──────────────────────────────────────────────────────────────────────',
          `  Supabase Configured : ${isSupabaseConfigured ? 'YES' : 'NO (Local Fallback Mode)'}`,
          `  Supabase Auth User  : ${supaUserEmail}`,
          `  Terminal Privilege  : ${context.isRoot ? 'ROOT / GODMODE (uid=0(rosh))' : 'USER (uid=1000(arun))'}`,
          `  Custom Projects     : ${customEnabled ? 'VISIBLE' : 'HIDDEN (Defaults Only)'}`,
        ]),
      ],
    }
  }

  if (cmd === 'backup') {
    if (!context.isRoot) {
      return denyNonRoot('access backup tools', context.rawCommand, { ...context, requestAuth: true })
    }
    const action = (subCmd || 'show').toLowerCase()
    const [profile, links, certificates, projects, inquiries] = await Promise.all([
      fetchProfile(),
      getAllLinksAdmin(),
      fetchCertificates(),
      fetchProjects(),
      fetchSubmissions(),
    ])
    const snapshot = {
      profile,
      links,
      certificates,
      projects,
      inquiries,
      exportedAt: new Date().toISOString(),
      system: 'RoshZen Godmode CLI',
    }

    if (action === 'export' || action === 'download') {
      const blob = new Blob([JSON.stringify(snapshot, null, 2)], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `roshzen-backup-${new Date().toISOString().slice(0, 10)}.json`
      document.body.appendChild(a)
      a.click()
      a.remove()
      URL.revokeObjectURL(url)
      return { outputs: [makeOutput('success', '✓ Exported full portfolio backup JSON.')] }
    }

    if (action === 'reset') {
      if (!flags.f && !flags.force && !flags.y && !flags.yes) {
        return {
          outputs: [makeOutput('warning', '⚠ This resets local projects, certificates, links, profile, and inbox caches to factory defaults!')],
          interaction: {
            type: 'confirm',
            promptLabel: 'Confirm factory reset? [y/N]:',
            confirmAction: { kind: 'factory-reset', label: 'factory defaults' },
          },
        }
      }
      ;['roshzen_certificates', 'roshzen_projects', 'roshzen_projects_seed_v2', 'roshzen_links', 'roshzen_profile', 'roshzen_inquiries', 'roshzen_custom_projects_enabled'].forEach((k) => {
        try {
          localStorage.removeItem(k)
        } catch {
          // ignore
        }
      })
      clearLocalOverride('all')
      emitPortfolioDataChange('all')
      return { outputs: [makeOutput('success', '✓ Reset local caches to factory defaults & synchronized UI.')] }
    }

    const scope = (positional[0] || '').toLowerCase()
    const targetData = scope && snapshot[scope] !== undefined ? snapshot[scope] : snapshot
    return {
      outputs: [makeOutput('output', JSON.stringify(targetData, null, 2).split('\n'))],
    }
  }

  return null
}

// ─── CONFIRM & WIZARD COMPLETIONS ──────────────────────────────────────────────

export async function executeConfirmedAction(confirmAction, isRoot = false) {
  if (!isRoot) {
    return [makeOutput('error', 'Permission denied: root privileges required.')]
  }
  if (!confirmAction) return [makeOutput('output', 'No action specified.')]
  switch (confirmAction.kind) {
    case 'delete-project':
      await deleteProject(confirmAction.id)
      return [makeOutput('success', `✓ Project "${confirmAction.label}" deleted & synced.`)]
    case 'delete-cert':
      await deleteCertificate(confirmAction.id)
      return [makeOutput('success', `✓ Certificate "${confirmAction.label}" deleted & synced.`)]
    case 'delete-link':
      await deleteLink(confirmAction.id)
      return [makeOutput('success', `✓ Link "${confirmAction.label}" deleted & synced.`)]
    case 'delete-inquiry':
      await deleteSubmission(confirmAction.id)
      return [makeOutput('success', `✓ Inquiry from "${confirmAction.label}" deleted.`)]
    case 'clear-inbox':
      await clearAllSubmissions()
      return [makeOutput('success', '✓ All inbox inquiries cleared.')]
    case 'factory-reset':
      ;['roshzen_certificates', 'roshzen_projects', 'roshzen_projects_seed_v2', 'roshzen_links', 'roshzen_profile', 'roshzen_inquiries', 'roshzen_custom_projects_enabled'].forEach((k) => {
        try {
          localStorage.removeItem(k)
        } catch {
          // ignore
        }
      })
      clearLocalOverride('all')
      emitPortfolioDataChange('all')
      return [makeOutput('success', '✓ Local portfolio stores reset to defaults.')]
    default:
      return [makeOutput('error', 'Unknown confirmed operation.')]
  }
}

export async function completeWizard(wizardId, data, isRoot = false) {
  if (wizardId !== 'inbox-send' && !isRoot) {
    return [makeOutput('error', 'Permission denied: root privileges required.')]
  }
  if (wizardId === 'proj-add') {
    const created = await createProject({
      title: data.title,
      idea: data.idea,
      stack: data.stack || '',
      features: data.features || '',
      github: data.github || '',
      live: data.live || '',
      is_active: true,
      is_custom: data.is_custom ?? true,
      position: data.position || 99,
    })
    return [
      makeOutput('success', [
        `✓ Created Project: "${created.title}" [${created.is_custom ? 'Custom' : 'Default'}]`,
        `  Stack: ${(created.stack || []).join(', ') || '—'}`,
        '  Synced live to Portfolio & Admin CMS.',
      ]),
    ]
  }

  if (wizardId === 'certs-add') {
    const created = await createCertificate({
      title: data.title,
      issuer: data.issuer,
      date: data.date || '',
      credentialId: data.credentialId || '',
      skills: data.skills || '',
      about: data.about || '',
      certificateImage: data.viewUrl || '',
      viewUrl: data.viewUrl || '',
      verifyUrl: data.verifyUrl || '',
      is_active: true,
      featured: false,
      position: data.position || 99,
    })
    return [makeOutput('success', `✓ Certificate "${created.title}" (${created.issuer}) saved & synced.`)]
  }

  if (wizardId === 'link-add') {
    const created = await createLink({
      title: data.title,
      url: data.url,
      description: data.description || '',
      platform: data.platform || 'web',
      color: data.color || '#ef4444',
      is_active: true,
      position: data.position || 99,
    })
    return [makeOutput('success', `✓ Link card "${created.title}" -> ${created.url} created & synced.`)]
  }

  if (wizardId === 'inbox-send') {
    const saved = await saveSubmission(data)
    return [makeOutput('success', `✓ Message sent to Arun's inbox (id: ${saved.id}).`)]
  }

  return [makeOutput('error', `Unknown wizard "${wizardId}".`)]
}

// ─── MAIN ROOT/GODMODE ROUTER ──────────────────────────────────────────────────

export async function executeAdminOrGodmodeCommand(rawCommand, context = {}) {
  const tokens = tokenizeCommand(rawCommand)
  if (tokens.length === 0) return null

  const command = tokens[0].toLowerCase()
  const restTokens = tokens.slice(1)

  // 1. SUDO / SU / GODMODE / ROSH AUTHENTICATION
  if (['sudo', 'su', 'godmode', 'rosh'].includes(command)) {
    const { positional, flags } = parseFlags(restTokens)

    // Keep friendly easter egg
    if (command === 'sudo' && positional.join(' ').toLowerCase().includes('hire arun')) {
      return { outputs: [makeOutput('success', '🎉 Access Granted! Hiring Arun Roshan is the best decision for your team!')] }
    }

    if (flags.k || (context.isRoot && positional[0]?.toLowerCase() === 'logout')) {
      await context.logout?.()
      return {
        outputs: [makeOutput('warning', '🔒 sudo credentials revoked; dropped back to standard shell.')],
        setRoot: false,
      }
    }

    // Keep public `rosh` / `su` without `rosh` invisible unless root or explicit confidential target
    if (command === 'rosh' && !context.isRoot) return null

    const rawEmailFlag =
      typeof flags.u === 'string' ? flags.u : typeof flags.email === 'string' ? flags.email : undefined
    const firstArg = positional[0]?.toLowerCase()
    const secondArg = positional[1]
    const fullRestLower = positional.join(' ').toLowerCase()

    const isSudoSubcommand =
      command === 'sudo' &&
      (firstArg === 'admin' ||
        fullRestLower === 'open admin' ||
        fullRestLower.startsWith('open admin '))

    const isDirectElevation =
      command === 'godmode' ||
      (command === 'su' && firstArg === 'rosh') ||
      (command === 'sudo' && (firstArg === 'rosh' || firstArg === 'su' || firstArg === 'login' || Boolean(rawEmailFlag)))

    if (!isDirectElevation && !isSudoSubcommand && !(context.isRoot && command === 'sudo')) {
      if (command === 'sudo') {
        return {
          outputs: [
            makeOutput('warning', 'arun is not in the sudoers file. This incident will be reported to the sysadmin.'),
          ],
        }
      }
      return null
    }

    const posEmailArg = isDirectElevation && command !== 'godmode' && secondArg && secondArg.includes('@') ? secondArg : undefined
    const emailFlag = rawEmailFlag || posEmailArg

    // Only read positional password for direct elevation triggers (`sudo rosh <pass>`, `godmode <pass>`), never treat `sudo open admin` args as passwords
    const inlinePosPassword = isDirectElevation
      ? positional.slice(command === 'godmode' ? 0 : 1).find((tok) => !tok.includes('@'))
      : undefined

    const inlinePassword = typeof flags.p === 'string'
      ? flags.p
      : typeof flags.password === 'string'
      ? flags.password
      : inlinePosPassword

    const subCommandAfterSudo =
      isSudoSubcommand || (context.isRoot && command === 'sudo' && !['rosh', 'su', 'login'].includes(firstArg || ''))
        ? positional.join(' ')
        : null

    // If user passed an inline password, validate immediately
    if (inlinePassword) {
      const authRes = await authenticateRootCredentials(inlinePassword, emailFlag, context.login)
      if (!authRes.ok) {
        const errMsg = authRes.missingEmail
          ? 'sudo: no admin email available. Run "sudo rosh" interactively or pass -u <email>.'
          : `sudo: incorrect password attempt for user '${emailFlag || 'rosh'}'. Access denied.`
        return {
          outputs: [makeOutput('error', errMsg)],
          sound: 'denied',
        }
      }
      const banner = getGodmodeBanner(authRes.email)
      if (subCommandAfterSudo) {
        const subResult = await executeAdminOrGodmodeCommand(subCommandAfterSudo, {
          ...context,
          isRoot: true,
          isAdmin: true,
          rawCommand: subCommandAfterSudo,
        })
        return {
          outputs: [...banner, ...(subResult?.outputs || [])],
          interaction: subResult?.interaction,
          setRoot: true,
          sound: 'granted',
        }
      }
      return { outputs: banner, setRoot: true, sound: 'granted' }
    }

    // Already in root shell
    if (context.isRoot) {
      if (subCommandAfterSudo) {
        return executeAdminOrGodmodeCommand(subCommandAfterSudo, { ...context, rawCommand: subCommandAfterSudo })
      }
      return {
        outputs: [makeOutput('success', '⚡ Already inside ROSH GODMODE ROOT SHELL (uid=0). Type "godhelp" to see all root commands.')],
      }
    }

    // Check if already logged into verified Admin AuthContext (e.g. visited #admin earlier) unless specifying a custom email/password flag
    if (context.authUser && context.isAdmin && !flags.p && !flags.password && !emailFlag) {
      const banner = getGodmodeBanner(context.authUser.email)
      if (subCommandAfterSudo) {
        const subResult = await executeAdminOrGodmodeCommand(subCommandAfterSudo, {
          ...context,
          isRoot: true,
          rawCommand: subCommandAfterSudo,
        })
        return {
          outputs: [...banner, ...(subResult?.outputs || [])],
          interaction: subResult?.interaction,
          setRoot: true,
          sound: 'granted',
        }
      }
      return {
        outputs: banner,
        setRoot: true,
        sound: 'granted',
      }
    }

    // Prompt for admin email first if no candidate email is configured or remembered
    if (!emailFlag && getCandidateAdminEmails().length === 0) {
      return {
        outputs: [],
        interaction: {
          type: 'email',
          promptLabel: '[sudo] admin email:',
          pendingCommand: subCommandAfterSudo || null,
        },
      }
    }

    // Prompt confidential inline Unix password
    return {
      outputs: [],
      interaction: {
        type: 'password',
        user: emailFlag || 'rosh',
        email: emailFlag,
        pendingCommand: subCommandAfterSudo || null,
      },
    }
  }

  // 2. EXIT / LOGOUT (confidential behaviors suppressed when non-root)
  if (command === 'exit') {
    if (context.isRoot) {
      return {
        outputs: [makeOutput('output', 'exit\nDropped root shell -> returning to arun@roshzen:~$')],
        setRoot: false,
      }
    }
    return { outputs: [makeOutput('output', 'Session active. Press Ctrl+D to close terminal view.')] }
  }

  if (command === 'logout') {
    if (!context.isRoot && !context.authUser) return null
    await context.logout?.()
    return {
      outputs: [makeOutput('warning', '🔒 Signed out & exited privileged shell.')],
      setRoot: false,
    }
  }

  // Strictly block ALL admin/godmode CMS commands for unprivileged public visitors (zero leakage)
  if (!context.isRoot && ['godhelp', 'admin', 'proj', 'link', 'links', 'certs', 'inbox', 'inquiries', 'profile', 'backup', 'db', 'supabase', 'analytics'].includes(command)) {
    return null
  }

  if (command === 'open' && restTokens[0]?.toLowerCase() === 'admin' && (context.isRoot || (context.authUser && context.isAdmin))) {
    const tab = (restTokens[1] || '').toLowerCase()
    if (tab && ADMIN_TABS.includes(tab)) setPendingAdminTab(tab)
    navigateSpa(tab && ADMIN_TABS.includes(tab) ? `#admin/${tab}` : '#admin')
    return {
      outputs: [makeOutput('success', `⚡ Launching RoshZen Admin Dashboard${tab ? ` [${tab.toUpperCase()} tab]` : ''}...`)],
    }
  }

  if (command === 'godhelp') {
    return { outputs: renderGodHelp() }
  }

  // 3. ADMIN ROUTER (`admin ...`)
  if (command === 'admin') {
    const sub = (restTokens[0] || 'help').toLowerCase()
    const subRest = restTokens.slice(1)

    if (sub === 'help' || sub === '--help' || sub === '-h') {
      return { outputs: renderGodHelp() }
    }
    if (sub === 'gui' || sub === 'ui' || sub === 'open' || sub === 'dashboard') {
      if (!context.isRoot && !(context.authUser && context.isAdmin)) {
        return denyNonRoot('launch Admin Dashboard GUI', rawCommand, { ...context, requestAuth: true })
      }
      const tab = (subRest[0] || '').toLowerCase()
      if (tab && ADMIN_TABS.includes(tab)) {
        setPendingAdminTab(tab)
      }
      navigateSpa(tab && ADMIN_TABS.includes(tab) ? `#admin/${tab}` : '#admin')
      return {
        outputs: [
          makeOutput('success', `⚡ Launching RoshZen Command Center UI${tab ? ` [${tab.toUpperCase()} tab]` : ''}...`),
        ],
      }
    }
    if (sub === 'projects' || sub === 'proj') return handleProjectAdmin(subRest[0], subRest.slice(1), { ...context, rawCommand })
    if (sub === 'certs' || sub === 'certificates') return handleCertsAdmin(subRest[0], subRest.slice(1), { ...context, rawCommand })
    if (sub === 'links' || sub === 'link') return handleLinksAdmin(subRest[0], subRest.slice(1), { ...context, rawCommand })
    if (sub === 'inbox' || sub === 'inquiries') return handleInboxAdmin(subRest[0], subRest.slice(1), { ...context, rawCommand })
    if (sub === 'profile') return handleProfileAdmin(subRest[0], subRest.slice(1), { ...context, rawCommand })
    if (sub === 'stats' || sub === 'analytics') return handleBackupAndSystem('analytics', null, ['--admin'], { ...context, rawCommand })
    if (sub === 'backup') return handleBackupAndSystem('backup', subRest[0], subRest.slice(1), { ...context, rawCommand })
    return { outputs: [makeOutput('error', `Unknown admin module "${sub}". Type "godhelp" for all modules.`)] }
  }

  // 4. DIRECT SHORTHAND ENTITY COMMANDS (Root only)
  if (command === 'proj') {
    return handleProjectAdmin(restTokens[0], restTokens.slice(1), { ...context, rawCommand })
  }

  if (command === 'certs' && restTokens.length > 0) {
    return handleCertsAdmin(restTokens[0], restTokens.slice(1), { ...context, rawCommand })
  }

  if ((command === 'link' || (command === 'links' && restTokens.length > 0))) {
    return handleLinksAdmin(restTokens[0], restTokens.slice(1), { ...context, rawCommand })
  }

  if (command === 'inbox' || command === 'inquiries') {
    return handleInboxAdmin(restTokens[0], restTokens.slice(1), { ...context, rawCommand })
  }

  if (command === 'profile') {
    return handleProfileAdmin(restTokens[0], restTokens.slice(1), { ...context, rawCommand })
  }

  if (command === 'backup' || command === 'db' || command === 'supabase') {
    return handleBackupAndSystem(command, restTokens[0], restTokens.slice(1), { ...context, rawCommand })
  }

  if (command === 'analytics') {
    return handleBackupAndSystem('analytics', null, restTokens, { ...context, rawCommand })
  }

  // 5. NAVIGATION & UNIFIED UI CONTROLLER
  if (command === 'nav' || command === 'scroll') {
    const target = (restTokens[0] || '').toLowerCase().replace(/^#/, '')
    if (!target) {
      const targetsList = context.isRoot
        ? [...PORTFOLIO_SECTIONS, 'links', 'admin']
        : PORTFOLIO_SECTIONS
      return {
        outputs: [makeOutput('output', `Usage: nav <${targetsList.join('|')}>`)],
      }
    }
    if (target === 'admin') {
      if (!context.isRoot) return { outputs: [makeOutput('error', 'nav: unknown destination "admin".')] }
      navigateSpa('#admin')
      return { outputs: [makeOutput('success', '⚡ Switched to #admin Command Center.')] }
    }
    if (context.isRoot && ['links', 'login'].includes(target)) {
      navigateSpa(`#${target}`)
      return { outputs: [makeOutput('success', `⚡ Switched route to #${target}.`)] }
    }
    if (PORTFOLIO_SECTIONS.includes(target)) {
      scrollSection(target)
      return { outputs: [makeOutput('success', `⚡ Scrolled to #${target} section.`)] }
    }
    return { outputs: [makeOutput('error', `Unknown navigation target "${target}".`)] }
  }

  if (command === 'ui') {
    const feature = (restTokens[0] || '').toLowerCase()
    const stateArg = (restTokens[1] || 'toggle').toLowerCase()
    if (!feature) {
      return { outputs: [makeOutput('output', 'Usage: ui <crt|matrix|sound|fullscreen> <on|off|toggle>')] }
    }
    if (feature === 'crt') {
      const want = stateArg === 'toggle' ? !context.crtMode : stateArg === 'on'
      if (want !== Boolean(context.crtMode)) context.toggleCrt?.()
      return { outputs: [makeOutput('success', `📺 CRT Scanlines: ${want ? 'ON' : 'OFF'}`)] }
    }
    if (feature === 'matrix') {
      const want = stateArg === 'toggle' ? true : stateArg === 'on'
      context.setMatrixActive?.(want)
      return { outputs: [makeOutput('success', `🟢 Matrix Rain: ${want ? 'ON' : 'OFF'}`)] }
    }
    if (feature === 'sound') {
      const want = stateArg === 'toggle' ? !context.soundEnabled : stateArg === 'on'
      context.setSoundEnabled?.(want)
      return { outputs: [makeOutput('success', `🔊 Terminal Sound: ${want ? 'ON' : 'MUTED'}`)] }
    }
    if (feature === 'fullscreen' || feature === 'fs') {
      const want = stateArg === 'toggle' ? !context.fullscreen : stateArg === 'on'
      if (want !== Boolean(context.fullscreen)) context.toggleFullscreen?.()
      return { outputs: [makeOutput('success', `🖥 Terminal Fullscreen: ${want ? 'ON' : 'OFF'}`)] }
    }
    return { outputs: [makeOutput('error', `Unknown UI feature "${feature}". Try: crt, matrix, sound, fullscreen.`)] }
  }

  return null
}

// ─── AUTOCOMPLETE DEFINITIONS ──────────────────────────────────────────────────

export const GODMODE_BASE_COMMANDS = [
  'sudo',
  'sudo rosh',
  'sudo su',
  'godmode',
  'godhelp',
  'admin',
  'proj',
  'link',
  'inbox',
  'profile',
  'backup',
  'db',
  'nav',
  'ui',
  'exit',
  'logout',
]

export function getAdminSuggestions(parts) {
  if (parts.length < 2) return null
  const cmd = parts[0].toLowerCase()
  const sub = (parts[1] || '').toLowerCase()

  const subMap = {
    sudo: ['rosh', 'su', 'login', 'admin', 'hire arun', '-k'],
    admin: ['gui', 'projects', 'certs', 'links', 'inbox', 'profile', 'analytics', 'backup', 'help'],
    proj: ['ls', 'show', 'custom', 'add', 'edit', 'toggle', 'enable', 'disable', 'mv', 'rm'],
    certs: ['ls', 'show', 'add', 'edit', 'toggle', 'feature', 'mv', 'rm'],
    link: ['ls', 'open', 'add', 'edit', 'toggle', 'mv', 'rm'],
    links: ['ls', 'open', 'add', 'edit', 'toggle', 'mv', 'rm'],
    inbox: ['ls', 'read', 'unread', 'star', 'reply', 'send', 'rm', 'clear'],
    profile: ['show', 'set'],
    backup: ['export', 'show', 'reset'],
    db: ['status'],
    supabase: ['status'],
    nav: [...PORTFOLIO_SECTIONS, 'links', 'admin', 'login'],
    ui: ['crt', 'matrix', 'sound', 'fullscreen'],
  }

  if (parts.length === 2 && subMap[cmd]) {
    return subMap[cmd].filter((s) => s.startsWith(sub)).map((s) => `${cmd} ${s}`)
  }

  if (cmd === 'proj' && sub === 'custom' && parts.length === 3) {
    const arg = parts[2].toLowerCase()
    return ['on', 'off', 'toggle', 'status'].filter((s) => s.startsWith(arg)).map((s) => `proj custom ${s}`)
  }

  if (cmd === 'admin' && sub === 'gui' && parts.length === 3) {
    const arg = parts[2].toLowerCase()
    return ADMIN_TABS.filter((t) => t.startsWith(arg)).map((t) => `admin gui ${t}`)
  }

  return null
}
