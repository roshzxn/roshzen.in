import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Bell, Minimize2, Tv, Volume2, VolumeX } from 'lucide-react'
import {
  executeCommandAsync,
  getDynamicSuggestions,
  getWelcomeEntry,
} from './command'
import {
  authenticateRootCredentials,
  completeWizard,
  executeConfirmedAction,
  getGodmodeBanner,
  redactSensitiveCommand,
  splitChainedCommands,
} from './adminCommands'
import { useAuth } from '../../private-links/context/AuthContext'
import { soundFX } from './sound'
import TerminalHistory from './TerminalHistory'
import TerminalInput from './TerminalInput'
import { terminalThemes, themeNames } from './theme'
import { applyPortfolioTheme, getStoredTheme } from '../../utils/portfolioTheme'
import './terminal.css'

const createId = () => `${Date.now()}-${Math.random().toString(16).slice(2)}`

const createOutputEntry = (output) => ({
  id: createId(),
  kind: 'output',
  type: output.type,
  lines: output.lines,
})

const createCommandEntry = (command, prompt = 'arun@roshzen:~$', isRoot = false) => ({
  id: createId(),
  kind: 'command',
  command,
  prompt,
  isRoot,
})

function MatrixRain({ active }) {
  const columns = useMemo(
    () =>
      Array.from({ length: 36 }, (_, index) => ({
        id: index,
        delay: `${(index % 9) * 0.24}s`,
        duration: `${2.5 + (index % 7) * 0.22}s`,
        text: Array.from({ length: 16 }, () => (Math.random() > 0.5 ? '1' : '0')).join(''),
      })),
    [],
  )

  if (!active) return null

  return (
    <div className="dt-matrix" aria-hidden="true">
      {columns.map((column) => (
        <span
          key={column.id}
          style={{
            left: `${(column.id / columns.length) * 100}%`,
            animationDelay: column.delay,
            animationDuration: column.duration,
          }}
        >
          {column.text}
        </span>
      ))}
    </div>
  )
}

const BOOT_STEPS = [
  'RoshZen BIOS v4.2.0 (C) 2026 RoshZen Corp.',
  'Memory Test: 32768MB OK',
  'Detecting Hardware: CPU Cores: 8, GPU: WebGL Accelerated',
  'Loading Kernel Image v6.10.0-custom...',
  'Mounting Virtual File System (VFS)... OK',
  'Starting System Daemon & React 19 Engine...',
  'Initializing RoshZen Hacker Terminal CLI...',
  'SYSTEM READY.',
]

function BootSequence({ onComplete }) {
  const [bootLog, setBootLog] = useState([])
  const onCompleteRef = useRef(onComplete)

  useEffect(() => {
    onCompleteRef.current = onComplete
  }, [onComplete])

  useEffect(() => {
    const handleSkipKey = (e) => {
      if (e.key === 'Enter' || e.key === 'Escape' || e.key === ' ') {
        e.preventDefault()
        onCompleteRef.current?.()
      }
    }
    window.addEventListener('keydown', handleSkipKey)
    return () => window.removeEventListener('keydown', handleSkipKey)
  }, [])

  useEffect(() => {
    let index = 0
    soundFX.playBoot()
    const interval = setInterval(() => {
      if (index < BOOT_STEPS.length) {
        const line = BOOT_STEPS[index]
        setBootLog((prev) => [...prev, line])
        index++
      } else {
        clearInterval(interval)
        setTimeout(() => onCompleteRef.current?.(), 600)
      }
    }, 280)
    return () => clearInterval(interval)
  }, [])

  return (
    <div
      className="p-6 font-mono text-xs text-green-400 bg-black h-full flex flex-col justify-center cursor-pointer"
      onClick={() => onCompleteRef.current?.()}
    >
      {bootLog.map((line, i) => (
        <div key={i} className="my-0.5 tracking-wider animate-fade-in">
          <span className="text-slate-500">[{ (i * 0.12).toFixed(2) }]</span> {line}
        </div>
      ))}
      <div className="mt-3 text-[11px] text-slate-500">[Press Enter or click to skip BIOS]</div>
    </div>
  )
}

/**
 * @param {{ drawerMode?: boolean; isOpen?: boolean; onRequestClose?: () => void }} [props]
 */
function Terminal({ drawerMode = false, isOpen = true, onRequestClose } = {}) {
  const auth = useAuth()
  const [entries, setEntries] = useState(() => [createOutputEntry(getWelcomeEntry())])
  const [input, setInput] = useState('')
  const [isRoot, setIsRoot] = useState(false)
  const [interaction, setInteraction] = useState(null)
  const [isBusy, setIsBusy] = useState(false)

  // Command history persistence (Max 100 commands) - Requirement #1
  const [history, setHistory] = useState(() => {
    if (typeof window === 'undefined') return []
    try {
      const stored = localStorage.getItem('roshzen_term_history')
      const parsed = stored ? JSON.parse(stored) : []
      return Array.isArray(parsed)
        ? parsed.filter((item) => typeof item === 'string').slice(-100)
        : []
    } catch {
      return []
    }
  })
  const [historyIndex, setHistoryIndex] = useState(null)
  const prevIsAdminRef = useRef(Boolean(auth?.isAdmin))

  // Drop root shell automatically if admin auth is revoked or logged out
  useEffect(() => {
    const currentlyAdmin = Boolean(auth?.isAdmin && auth?.user)
    if (prevIsAdminRef.current && !currentlyAdmin) {
      setIsRoot(false)
      setInteraction((prev) => (prev?.wizardId === 'inbox-send' ? prev : null))
    }
    prevIsAdminRef.current = currentlyAdmin
  }, [auth?.isAdmin, auth?.user])

  // Theme persistence - Universal Portfolio Synchronization
  const [themeName, setThemeName] = useState(() => {
    if (typeof window === 'undefined') return 'default'
    return getStoredTheme()
  })

  // Mute typing/boot audio automatically on portfolio entry
  const [soundEnabled, setSoundEnabled] = useState(false)

  useEffect(() => {
    soundFX.enabled = soundEnabled
    if (!soundEnabled && soundFX.isLoFiPlaying) {
      soundFX.stopLoFi()
    }
  }, [soundEnabled])
  const [isBooting, setIsBooting] = useState(() => {
    if (typeof window === 'undefined') return false
    try {
      const visited = localStorage.getItem('roshzen_visited')
      if (!visited) {
        localStorage.setItem('roshzen_visited', 'true')
        return true
      }
      return false
    } catch {
      return false
    }
  })

  const [toastMessage, setToastMessage] = useState(null)
  const [matrixActive, setMatrixActive] = useState(false)
  const [focused, setFocused] = useState(false)
  const [focusTick, setFocusTick] = useState(0)
  const [fullscreen, setFullscreen] = useState(false)
  const [crtMode, setCrtMode] = useState(() => {
    if (typeof window === 'undefined') return false
    try {
      return localStorage.getItem('roshzen_term_crt') === 'true'
    } catch {
      return false
    }
  })

  const toggleCrtMode = useCallback(() => {
    setCrtMode((prev) => {
      const next = !prev
      try {
        localStorage.setItem('roshzen_term_crt', String(next))
      } catch {
        // ignore
      }
      return next
    })
  }, [])
  const bodyRef = useRef(null)
  const terminalRef = useRef(null)
  const inputValueRef = useRef(input)
  inputValueRef.current = input

  const handleSetTheme = (newTheme) => {
    setThemeName(newTheme)
    applyPortfolioTheme(newTheme)
  }

  useEffect(() => {
    if (drawerMode && isOpen && !isBooting) {
      setFocused(true)
      setFocusTick((prev) => prev + 1)
      const timer = setTimeout(() => {
        setFocused(true)
        setFocusTick((prev) => prev + 1)
      }, 320)
      return () => clearTimeout(timer)
    }
    return undefined
  }, [drawerMode, isOpen, isBooting])

  useEffect(() => {
    const handleSync = (e) => {
      const externalTheme = e.detail?.theme
      if (externalTheme && externalTheme !== themeName) {
        setThemeName(externalTheme)
      }
    }
    window.addEventListener('portfolio-theme-change', handleSync)
    return () => window.removeEventListener('portfolio-theme-change', handleSync)
  }, [themeName])

  const showToast = (msg) => {
    setToastMessage(msg)
    soundFX.playNotification()
    setTimeout(() => setToastMessage(null), 3500)
  }

  const toggleFullscreen = useCallback(() => {
    setFullscreen((prev) => !prev)
  }, [])

  const closeFullscreen = useCallback(() => {
    setFullscreen(false)
  }, [])

  const basePrompt = isRoot ? 'rosh@roshzen:/root#' : 'arun@roshzen:~$'

  const getActivePromptLabel = () => {
    if (!interaction) return basePrompt
    if (interaction.type === 'email') {
      return interaction.promptLabel || '[sudo] admin email:'
    }
    if (interaction.type === 'password') {
      return `[sudo] password for ${interaction.user || 'rosh'}:`
    }
    if (interaction.type === 'confirm') {
      return interaction.promptLabel || 'Confirm? [y/N]:'
    }
    if (interaction.type === 'wizard') {
      const step = interaction.steps[interaction.stepIndex]
      return `${step?.label || 'Input'}:`
    }
    return basePrompt
  }

  const getActivePlaceholderHint = () => {
    if (!interaction) return ''
    if (interaction.type === 'email') return 'enter admin email, Esc to cancel'
    if (interaction.type === 'password') return '(hidden input, Esc to cancel)'
    if (interaction.type === 'wizard') {
      const step = interaction.steps[interaction.stepIndex]
      return step?.defaultValue ? `default: "${step.defaultValue}"` : step?.required ? 'required' : 'optional (Enter to skip)'
    }
    return ''
  }

  const handleInterrupt = useCallback((currentInput) => {
    const activeValue = currentInput !== undefined ? currentInput : inputValueRef.current
    const cancelledText = interaction?.type === 'password'
      ? '^C'
      : activeValue
      ? `${activeValue}^C`
      : '^C'

    const activePrompt = interaction
      ? interaction.type === 'email'
        ? interaction.promptLabel || '[sudo] admin email:'
        : interaction.type === 'password'
        ? `[sudo] password for ${interaction.user || 'rosh'}:`
        : interaction.type === 'wizard'
        ? `${interaction.steps[interaction.stepIndex]?.label || 'wizard'}:`
        : interaction.promptLabel || basePrompt
      : basePrompt

    const extra = interaction ? [createOutputEntry({ type: 'warning', lines: ['[Operation cancelled]'] })] : []
    setEntries((previous) => [
      ...previous,
      createCommandEntry(cancelledText, activePrompt, isRoot && !interaction),
      ...extra,
    ].slice(-120))
    setInteraction(null)
    setInput('')
    setMatrixActive(false)
    if (soundEnabled) soundFX.playTyping()
  }, [soundEnabled, interaction, basePrompt, isRoot])

  // Central return-to-terminal prompt controller
  const focusTerminalPrompt = useCallback((addSigint = true) => {
    if (addSigint) {
      handleInterrupt(inputValueRef.current)
    }
    // Blur any active element inside interactive components or on page
    if (document.activeElement && document.activeElement !== terminalRef.current) {
      document.activeElement.blur?.()
    }
    setFocused(true)
    setFocusTick((prev) => prev + 1)
    if (soundEnabled) soundFX.playTyping()
    setTimeout(() => {
      bodyRef.current?.scrollTo({
        top: bodyRef.current.scrollHeight,
        behavior: 'smooth',
      })
    }, 40)
  }, [handleInterrupt, soundEnabled])

  // Global typing and SIGINT (Ctrl+C) listener
  useEffect(() => {
    if (drawerMode && !isOpen) return undefined

    const handleGlobalKeydown = (e) => {
      const isCtrl = e.ctrlKey || e.metaKey
      const key = e.key.toLowerCase()

      // 1. GLOBAL CTRL+C (SIGINT): Return to terminal prompt from any interactive component
      if (isCtrl && key === 'c') {
        const hasSelection = typeof window !== 'undefined' && window.getSelection()?.toString()?.trim()?.length > 0
        // If user highlighted text to copy, preserve default copy behavior
        if (!hasSelection) {
          e.preventDefault()
          focusTerminalPrompt(true)
          return
        }
      }

      // 2. GLOBAL ESCAPE: Abort active wizard/password interaction or close drawer
      if (key === 'escape') {
        if (fullscreen) {
          closeFullscreen()
        } else if (interaction) {
          focusTerminalPrompt(true)
        } else if (drawerMode && onRequestClose) {
          onRequestClose()
        } else {
          focusTerminalPrompt(false)
        }
        return
      }

      // 3. GLOBAL 'T' KEY: Press 't' anywhere on standalone portfolio to focus terminal
      if (!drawerMode && !isCtrl && !e.altKey && key === 't') {
        if (document.querySelector('[role="dialog"]')) return
        const activeEl = document.activeElement
        const activeTag = activeEl?.tagName?.toUpperCase()
        const isEditableField =
          activeEl &&
          (activeTag === 'INPUT' ||
            activeTag === 'TEXTAREA' ||
            activeTag === 'SELECT' ||
            activeEl.isContentEditable)

        // Trigger whenever user is not typing inside any form field or inside the terminal input itself
        if (!isEditableField) {
          e.preventDefault()
          terminalRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
          focusTerminalPrompt(false)
          setTimeout(() => {
            setFocusTick((prev) => prev + 1)
          }, 160)
          showToast('Terminal activated — start typing!')
          return
        }
      }

      // 4. Regular typing auto-focus only when interacting inside terminal container
      if (isCtrl || e.altKey || e.metaKey) return
      const targetTag = e.target?.tagName?.toLowerCase()
      if (targetTag === 'input' || targetTag === 'textarea' || targetTag === 'select' || e.target?.isContentEditable) {
        if (!terminalRef.current?.contains(e.target)) return
      }
      if (terminalRef.current?.contains(e.target)) {
        setFocused(true)
        setFocusTick((prev) => prev + 1)
      }
    }

    window.addEventListener('keydown', handleGlobalKeydown)
    return () => window.removeEventListener('keydown', handleGlobalKeydown)
  }, [drawerMode, isOpen, fullscreen, closeFullscreen, onRequestClose, focusTerminalPrompt, interaction])

  useEffect(() => {
    if (!fullscreen) return
    setFocused(true)
    const originalBodyOverflow = document.body.style.overflow
    const originalHtmlOverflow = document.documentElement.style.overflow
    document.body.style.overflow = 'hidden'
    document.documentElement.style.overflow = 'hidden'

    const handler = (e) => {
      if (e.key === 'Escape') closeFullscreen()
    }
    window.addEventListener('keydown', handler)
    return () => {
      document.body.style.overflow = originalBodyOverflow
      document.documentElement.style.overflow = originalHtmlOverflow
      window.removeEventListener('keydown', handler)
    }
  }, [fullscreen, closeFullscreen])

  const theme = terminalThemes[themeName] || terminalThemes.spiderverse

  const lastTabPrefixRef = useRef(null)

  const handleInputChange = (val) => {
    lastTabPrefixRef.current = null
    setInput(val)
  }

  // Auto-complete match options (confidential admin commands only visible in root mode)
  const matchingSuggestions = useMemo(() => {
    return getDynamicSuggestions(input, isRoot)
  }, [input, isRoot])

  const getLongestCommonPrefix = (strings) => {
    if (!strings || strings.length === 0) return ''
    let prefix = strings[0]
    for (let i = 1; i < strings.length; i++) {
      while (strings[i].indexOf(prefix) !== 0) {
        prefix = prefix.substring(0, prefix.length - 1)
        if (prefix === '') return ''
      }
    }
    return prefix
  }

  const autocomplete = () => {
    const raw = input.trimStart()
    if (!raw) return

    if (!lastTabPrefixRef.current) {
      lastTabPrefixRef.current = raw
    }

    const searchPrefix = lastTabPrefixRef.current
    const matches = getDynamicSuggestions(searchPrefix, isRoot)
    if (matches.length === 0) return

    if (matches.length === 1) {
      const completed = matches[0]
      setInput(completed + (completed.includes(' ') ? '' : ' '))
      return
    }

    const lcp = getLongestCommonPrefix(matches)
    const currentTrimmed = input.trim()

    if (lcp && lcp.length > currentTrimmed.length && currentTrimmed.length === searchPrefix.trim().length) {
      setInput(lcp)
    } else {
      const currentIndex = matches.indexOf(currentTrimmed)
      const nextIndex = currentIndex === -1 ? 0 : (currentIndex + 1) % matches.length
      setInput(matches[nextIndex])
    }
  }

  useEffect(() => {
    bodyRef.current?.scrollTo({
      top: bodyRef.current.scrollHeight,
      behavior: 'smooth',
    })
  }, [entries, input])

  const clearTerminal = () => {
    setEntries([])
  }

  const playSound = (type) => {
    if (!soundEnabled) return
    if (type === 'typing') soundFX.playTyping()
    if (type === 'enter') soundFX.playEnter()
  }

  const scrollToBottom = useCallback(() => {
    setFocused(true)
    setFocusTick((prev) => prev + 1)
    setTimeout(() => {
      bodyRef.current?.scrollTo({
        top: bodyRef.current.scrollHeight,
        behavior: 'smooth',
      })
    }, 40)
  }, [])

  const submitCommand = async (explicitCommand) => {
    if (isBusy) return
    const raw = typeof explicitCommand === 'string' ? explicitCommand : input

    // 1. INTERACTIVE MODES: Email / Password / Confirmation / Multi-step Wizard
    if (interaction) {
      const currentPromptLabel = getActivePromptLabel()
      setInput('')

      if (interaction.type === 'email') {
        const enteredEmail = raw.trim()
        setEntries((prev) => [
          ...prev,
          createCommandEntry(enteredEmail || '(empty)', currentPromptLabel, false),
        ].slice(-120))

        if (!enteredEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(enteredEmail)) {
          setEntries((prev) => [
            ...prev,
            createOutputEntry({
              type: 'warning',
              lines: ['Please enter a valid admin email address (or press Esc / Ctrl+C to cancel).'],
            }),
          ].slice(-120))
          scrollToBottom()
          return
        }

        setInteraction({
          type: 'password',
          user: enteredEmail,
          email: enteredEmail,
          pendingCommand: interaction.pendingCommand || null,
        })
        scrollToBottom()
        return
      }

      if (interaction.type === 'password') {
        const maskedDisplay = raw.length > 0 ? '•'.repeat(raw.length) : '(empty)'
        setEntries((prev) => [
          ...prev,
          createCommandEntry(maskedDisplay, currentPromptLabel, false),
        ].slice(-120))

        setIsBusy(true)
        try {
          const authRes = await authenticateRootCredentials(raw, interaction.email, auth?.login)
          if (authRes.ok) {
            setIsRoot(true)
            const pendingCmd = interaction.pendingCommand
            setInteraction(null)
            if (soundEnabled) soundFX.playAccessGranted()
            const bannerEntries = getGodmodeBanner(authRes.email).map(createOutputEntry)
            setEntries((prev) => [...prev, ...bannerEntries].slice(-120))

            if (pendingCmd) {
              await runCommandString(pendingCmd, true)
            }
          } else {
            if (soundEnabled) soundFX.playAccessDenied()
            const nextAttempts = (interaction.attempts || 0) + 1
            if (nextAttempts >= 3) {
              setInteraction(null)
              setEntries((prev) => [
                ...prev,
                createOutputEntry({
                  type: 'error',
                  lines: ['sudo: 3 incorrect password attempts. Incident reported to sysadmin.'],
                }),
              ].slice(-120))
            } else {
              setInteraction({ ...interaction, attempts: nextAttempts })
              setEntries((prev) => [
                ...prev,
                createOutputEntry({ type: 'warning', lines: ['Sorry, try again.'] }),
              ].slice(-120))
            }
          }
        } finally {
          setIsBusy(false)
          scrollToBottom()
        }
        return
      }

      if (interaction.type === 'confirm') {
        const answer = raw.trim()
        setEntries((prev) => [
          ...prev,
          createCommandEntry(answer || 'n', currentPromptLabel, isRoot),
        ].slice(-120))
        const actionToRun = interaction.confirmAction
        setInteraction(null)

        if (['y', 'yes'].includes(answer.toLowerCase())) {
          setIsBusy(true)
          try {
            const outs = await executeConfirmedAction(actionToRun, isRoot)
            setEntries((prev) => [...prev, ...outs.map(createOutputEntry)].slice(-120))
          } catch (err) {
            setEntries((prev) => [
              ...prev,
              createOutputEntry({ type: 'error', lines: [err?.message || 'Action failed.'] }),
            ].slice(-120))
          } finally {
            setIsBusy(false)
            scrollToBottom()
          }
        } else {
          setEntries((prev) => [
            ...prev,
            createOutputEntry({ type: 'output', lines: ['Aborted.'] }),
          ].slice(-120))
          scrollToBottom()
        }
        return
      }

      if (interaction.type === 'wizard') {
        const step = interaction.steps[interaction.stepIndex]
        const trimmed = raw.trim()
        const resolved = trimmed !== '' ? trimmed : step.defaultValue ?? ''

        setEntries((prev) => [
          ...prev,
          createCommandEntry(resolved || '(skip)', currentPromptLabel, isRoot),
        ].slice(-120))

        if (step.required && !resolved) {
          setEntries((prev) => [
            ...prev,
            createOutputEntry({ type: 'error', lines: [`${step.key} is required (or Ctrl+C to cancel).`] }),
          ].slice(-120))
          scrollToBottom()
          return
        }

        const parsedVal =
          step.parse === 'bool'
            ? ['y', 'yes', 'true', '1', 'on'].includes(resolved.toLowerCase())
            : resolved
        const nextData = { ...interaction.data, [step.key]: parsedVal }
        const nextIdx = interaction.stepIndex + 1

        if (nextIdx < interaction.steps.length) {
          setInteraction({ ...interaction, stepIndex: nextIdx, data: nextData })
          scrollToBottom()
          return
        }

        const wizId = interaction.wizardId
        setInteraction(null)
        setIsBusy(true)
        try {
          const outs = await completeWizard(wizId, nextData, isRoot)
          setEntries((prev) => [...prev, ...outs.map(createOutputEntry)].slice(-120))
        } catch (err) {
          setEntries((prev) => [
            ...prev,
            createOutputEntry({ type: 'error', lines: [err?.message || 'Operation failed.'] }),
          ].slice(-120))
        } finally {
          setIsBusy(false)
          scrollToBottom()
        }
        return
      }
    }

    // 2. STANDARD COMMAND EXECUTION (SUPPORTS QUOTES & && / ; CHAINS)
    const command = raw.trim()
    if (!command) return

    setInput('')
    const safeHistoryEntry = redactSensitiveCommand(command)
    const updatedHistory = [...history, safeHistoryEntry].slice(-100)
    setHistory(updatedHistory)
    setHistoryIndex(null)

    try {
      localStorage.setItem('roshzen_term_history', JSON.stringify(updatedHistory))
    } catch {
      // Ignore
    }

    await runCommandString(command, isRoot, safeHistoryEntry, updatedHistory)
  }

  const runCommandString = async (command, startingRoot, displayOverride = null, historySnapshot = history) => {
    if (command.trim().toLowerCase() === 'clear') {
      clearTerminal()
      scrollToBottom()
      return
    }

    const displayCmd = displayOverride || redactSensitiveCommand(command)
    const promptSnapshot = startingRoot ? 'rosh@roshzen:/root#' : 'arun@roshzen:~$'
    setEntries((previous) => [
      ...previous,
      createCommandEntry(displayCmd, promptSnapshot, startingRoot),
    ].slice(-120))

    const segments = splitChainedCommands(command)
    let currentRoot = startingRoot

    setIsBusy(true)
    try {
      for (let i = 0; i < segments.length; i++) {
        const { cmd: segCmd, op } = segments[i]
        if (segCmd.toLowerCase() === 'clear') {
          clearTerminal()
          continue
        }

        const context = {
          clearTerminal,
          setTheme: handleSetTheme,
          themeName,
          setMatrixActive,
          toggleFullscreen,
          fullscreen,
          playSound,
          history: historySnapshot,
          showToast,
          setSoundEnabled,
          triggerBoot: () => setIsBooting(true),
          toggleCrt: toggleCrtMode,
          crtMode,
          soundEnabled,
          isRoot: currentRoot,
          isAdmin: Boolean(auth?.isAdmin),
          authUser: auth?.isAdmin ? auth?.user || null : null,
          login: auth?.login,
          logout: auth?.logout,
        }

        const res = await executeCommandAsync(segCmd, context)
        const outputs = res?.outputs || []

        if (res?.setRoot !== undefined) {
          currentRoot = res.setRoot
          setIsRoot(res.setRoot)
        }
        if (res?.sound === 'granted' && soundEnabled) soundFX.playAccessGranted()
        if (res?.sound === 'denied' && soundEnabled) soundFX.playAccessDenied()

        if (outputs.length > 0) {
          setEntries((previous) => [
            ...previous,
            ...outputs.map(createOutputEntry),
          ].slice(-120))
        }

        if (res?.interaction) {
          setInteraction(res.interaction)
          break
        }

        const hadError = outputs.some((o) => o.type === 'error')
        if (hadError && op === '&&') break
      }
    } catch (err) {
      setEntries((previous) => [
        ...previous,
        createOutputEntry({ type: 'error', lines: [err?.message || 'Command execution failed.'] }),
      ].slice(-120))
    } finally {
      setIsBusy(false)
      scrollToBottom()
    }
  }

  const handleClearScreen = () => {
    clearTerminal()
    if (soundEnabled) soundFX.playEnter()
  }

  const handleEof = () => {
    setEntries((previous) => [
      ...previous,
      createOutputEntry({ type: 'warning', lines: ['logout', '[Process completed - type "boot" to restart session]'] }),
    ].slice(-120))
    setInput('')
  }

  const handleSuspend = () => {
    setMatrixActive(false)
    setEntries((previous) => [
      ...previous,
      createOutputEntry({ type: 'output', lines: ['[1]+ Stopped (suspended)'] }),
    ].slice(-120))
    setInput('')
  }

  const showPreviousCommand = () => {
    if (history.length === 0) return

    const nextIndex = historyIndex === null ? history.length - 1 : Math.max(historyIndex - 1, 0)
    setHistoryIndex(nextIndex)
    setInput(history[nextIndex])
  }

  const showNextCommand = () => {
    if (history.length === 0 || historyIndex === null) return

    const nextIndex = historyIndex + 1
    if (nextIndex >= history.length) {
      setHistoryIndex(null)
      setInput('')
      return
    }

    setHistoryIndex(nextIndex)
    setInput(history[nextIndex])
  }

  const terminalStyle = {
    '--dt-accent': theme.accent,
    '--dt-accent-soft': theme.accentSoft,
    '--dt-accent-glow': theme.accentGlow,
    '--dt-bg': theme.background,
    '--dt-bg-solid': theme.backgroundSolid,
    '--dt-header': theme.header,
    '--dt-text': theme.text,
    '--dt-muted': theme.muted,
    '--dt-prompt': theme.prompt,
    '--dt-output': theme.output,
    '--dt-success': theme.success,
    '--dt-warning': theme.warning,
    '--dt-error': theme.error,
  }

  const terminalContent = (
    <section
      ref={terminalRef}
      className={`developer-terminal theme-${themeName}${fullscreen ? ' is-fullscreen' : ''}${crtMode ? ' is-crt' : ''}${isRoot ? ' is-root' : ''}`}
      style={terminalStyle}
      onClick={(e) => {
        soundFX.unlockAudio()
        const selectionLen =
          typeof window !== 'undefined' ? window.getSelection()?.toString()?.trim()?.length || 0 : 0
        if (selectionLen > 0) return
        if (e.target?.closest?.('button, a, input, textarea, select')) return
        focusTerminalPrompt(false)
      }}
      onPointerDown={() => soundFX.unlockAudio()}
      aria-label="Interactive developer terminal"
    >
      <MatrixRain active={matrixActive} />

      {/* Terminal Toast Notification */}
      {toastMessage && (
        <div className="absolute top-12 right-6 z-[999] flex items-center gap-2 rounded-xl border border-red-500/40 bg-black/90 px-4 py-2 text-xs font-mono text-white shadow-2xl animate-slide-down">
          <Bell className="w-4 h-4 text-red-400 animate-bounce" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Terminal Header Bar */}
      <div className="dt-header flex items-center justify-between px-4 py-2.5">
        <div className="dt-window-controls flex items-center gap-2">
          <span
            className="dt-control dt-close cursor-pointer"
            onClick={(e) => {
              e.stopPropagation()
              if (fullscreen) {
                closeFullscreen()
              } else if (drawerMode && onRequestClose) {
                onRequestClose()
              } else {
                clearTerminal()
              }
            }}
            role="button"
            tabIndex={0}
            aria-label={fullscreen ? 'Close fullscreen' : drawerMode ? 'Close terminal drawer' : 'Clear terminal'}
            title={fullscreen ? 'Exit fullscreen' : drawerMode ? 'Close terminal drawer' : 'Clear terminal'}
          />
          <span
            className="dt-control dt-minimize dt-minimize-btn cursor-pointer"
            onClick={(e) => {
              e.stopPropagation()
              if (fullscreen) {
                closeFullscreen()
              } else if (drawerMode && onRequestClose) {
                onRequestClose()
              }
            }}
            role="button"
            tabIndex={0}
            aria-label="Minimize"
            title={drawerMode ? 'Minimize drawer' : 'Minimize'}
          />
          <span
            className="dt-control dt-maximize dt-maximize-btn cursor-pointer"
            onClick={(e) => { e.stopPropagation(); toggleFullscreen() }}
            role="button"
            tabIndex={0}
            aria-label="Maximize"
            title="Maximize Fullscreen"
          />
        </div>

        <div className="dt-title flex items-center gap-2 font-mono text-xs text-slate-300">
          <span>{isRoot ? 'rosh@roshzen: /root' : 'arun@roshzen: ~'}</span>
          {isRoot && (
            <span className="rounded px-2 py-0.5 text-[10px] uppercase font-bold dt-godmode-badge">
              ⚡ GODMODE
            </span>
          )}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              e.currentTarget?.blur?.()
              const currentIndex = themeNames.indexOf(themeName)
              const nextTheme = themeNames[(currentIndex + 1) % themeNames.length]
              handleSetTheme(nextTheme)
              showToast(`Theme: ${nextTheme}`)
              soundFX.playEnter()
              focusTerminalPrompt(false)
            }}
            className="rounded bg-red-500/20 hover:bg-red-500/35 px-2 py-0.5 text-[10px] uppercase font-bold text-red-400 border border-red-500/30 cursor-pointer transition-all hover:scale-105 active:scale-95 flex items-center gap-1"
            title="Click to switch theme (or run 'theme <name>')"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-red-400 animate-pulse" />
            <span>{themeName}</span>
          </button>
          {crtMode && (
            <span className="rounded bg-amber-500/20 px-1.5 py-0.2 text-[9px] uppercase font-bold text-amber-400 border border-amber-500/30 animate-pulse">
              CRT
            </span>
          )}
        </div>

        <div className="dt-activity flex items-center gap-2">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              e.currentTarget?.blur?.()
              toggleCrtMode()
              soundFX.unlockAudio()
              soundFX.playTyping()
              focusTerminalPrompt(false)
            }}
            className={`transition-colors cursor-pointer p-1 rounded hover:bg-white/10 ${crtMode ? 'text-amber-400 bg-amber-400/10' : 'text-slate-400 hover:text-white'}`}
            title={crtMode ? 'CRT Scanlines ON (click to disable)' : 'CRT Scanlines OFF (click to enable)'}
          >
            <Tv size={15} />
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              e.currentTarget?.blur?.()
              const next = !soundEnabled
              soundFX.enabled = next
              setSoundEnabled(next)
              if (next) {
                soundFX.unlockAudio()
                soundFX.playTyping()
              }
              showToast(next ? 'Terminal sound ON' : 'Terminal sound MUTED')
              focusTerminalPrompt(false)
            }}
            className="text-slate-400 hover:text-white transition-colors cursor-pointer p-1 rounded hover:bg-white/10"
            title={soundEnabled ? 'Sound is ON (click to mute)' : 'Sound is MUTED on entry (click to enable)'}
          >
            {soundEnabled ? <Volume2 size={15} className="text-emerald-400" /> : <VolumeX size={15} className="text-slate-500" />}
          </button>

          {fullscreen ? (
            <button className="dt-exit-fullscreen flex items-center gap-1 text-xs text-slate-300 hover:text-white" onClick={closeFullscreen} aria-label="Exit fullscreen">
              <Minimize2 size={14} />
              <span>Exit</span>
            </button>
          ) : (
            <div className="flex items-center gap-1.5 text-[10px] font-mono font-bold text-emerald-400">
              <span className="dt-pulse bg-emerald-500 w-2 h-2 rounded-full animate-ping" />
              ONLINE
            </div>
          )}
        </div>
      </div>

      {/* Terminal Body Container */}
      <div className="dt-body" ref={bodyRef}>
        {isBooting ? (
          <BootSequence onComplete={() => setIsBooting(false)} />
        ) : (
          <>
            <TerminalHistory
              entries={entries}
              onReturnToPrompt={focusTerminalPrompt}
            />
            <TerminalInput
              value={input}
              onChange={handleInputChange}
              onSubmit={submitCommand}
              onHistoryPrevious={showPreviousCommand}
              onHistoryNext={showNextCommand}
              onAutocomplete={autocomplete}
              onInterrupt={handleInterrupt}
              onClearScreen={handleClearScreen}
              onEof={handleEof}
              onSuspend={handleSuspend}
              focused={focused}
              focusTick={focusTick}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              playSound={playSound}
              autoCompleteSuggestions={matchingSuggestions}
              promptLabel={getActivePromptLabel()}
              isRoot={isRoot}
              inputMode={interaction?.type || 'command'}
              placeholderHint={getActivePlaceholderHint()}
              disabled={isBusy}
            />
          </>
        )}
      </div>
    </section>
  )

  if (fullscreen) {
    return (
      <>
        <div className="developer-terminal-placeholder" aria-hidden="true">
          <div className="dt-placeholder-content">
            <span className="dt-pulse" />
            <span>Terminal is in Full Screen mode</span>
            <button
              type="button"
              className="dt-placeholder-restore"
              onClick={closeFullscreen}
            >
              Restore window
            </button>
          </div>
        </div>
        {createPortal(
          <div className="dt-fullscreen-root">{terminalContent}</div>,
          document.body,
        )}
      </>
    )
  }

  return terminalContent
}

export default Terminal
