import { useEffect, useRef, useState } from 'react'
import { isSupabaseConfigured } from '../private-links/lib/supabaseClient'
import {
  CONTACT_LIMITS,
  checkClientSubmissionRateLimit,
  recordClientSubmissionRateLimit,
  sanitizeAndValidateContactInput,
  saveSubmission,
} from '../private-links/lib/submissionService'
import { resolveApiBaseUrl } from '../utils/urlUtils'

export interface ContactFormState {
  name: string
  email: string
  projectType: string
  message: string
  website: string
}

interface TurnstileWidgetApi {
  render: (
    container: HTMLElement,
    options: {
      sitekey: string
      theme?: 'dark' | 'light' | 'auto'
      callback?: (token: string) => void
      'expired-callback'?: () => void
      'error-callback'?: () => void
    }
  ) => string
  reset: (widgetId?: string) => void
  remove: (widgetId?: string) => void
}

const INITIAL_STATE: ContactFormState = {
  name: '',
  email: '',
  projectType: 'Portfolio website',
  message: '',
  website: '',
}

const TURNSTILE_SCRIPT_SRC = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'

function readConfiguredEnv(value: unknown): string {
  if (typeof value !== 'string') return ''
  const trimmed = value.trim()
  if (!trimmed || trimmed.startsWith('your-')) return ''
  return trimmed
}

function getTurnstileApi(): TurnstileWidgetApi | undefined {
  if (typeof window === 'undefined') return undefined
  return (window as Window & { turnstile?: TurnstileWidgetApi }).turnstile
}

export function useContactForm(preselectedProjectType?: string) {
  const [form, setForm] = useState<ContactFormState>(() => ({
    ...INITIAL_STATE,
    projectType: preselectedProjectType || INITIAL_STATE.projectType,
  }))
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const [errorMsg, setErrorMsg] = useState('')
  const [turnstileToken, setTurnstileToken] = useState('')

  const mountedAtRef = useRef<number>(Date.now())
  const turnstileContainerRef = useRef<HTMLDivElement | null>(null)
  const turnstileWidgetIdRef = useRef<string | null>(null)

  const turnstileSiteKey = readConfiguredEnv(import.meta.env.VITE_TURNSTILE_SITE_KEY)
  const turnstileEnabled = Boolean(turnstileSiteKey)

  useEffect(() => {
    if (preselectedProjectType) {
      setForm((prev) => ({ ...prev, projectType: preselectedProjectType }))
    }
  }, [preselectedProjectType])

  useEffect(() => {
    if (!turnstileEnabled) return

    let cancelled = false

    const mountWidget = () => {
      if (cancelled || !turnstileContainerRef.current || turnstileWidgetIdRef.current) return
      const api = getTurnstileApi()
      if (!api) return
      turnstileWidgetIdRef.current = api.render(turnstileContainerRef.current, {
        sitekey: turnstileSiteKey,
        theme: 'dark',
        callback: (token: string) => setTurnstileToken(token),
        'expired-callback': () => setTurnstileToken(''),
        'error-callback': () => setTurnstileToken(''),
      })
    }

    if (getTurnstileApi()) {
      mountWidget()
    } else if (typeof document !== 'undefined') {
      const existing = document.querySelector<HTMLScriptElement>(
        'script[data-turnstile-script="true"]'
      )
      const script = existing || document.createElement('script')
      if (!existing) {
        script.src = TURNSTILE_SCRIPT_SRC
        script.async = true
        script.defer = true
        script.dataset.turnstileScript = 'true'
        document.head.appendChild(script)
      }
      script.addEventListener('load', mountWidget)
      return () => {
        cancelled = true
        script.removeEventListener('load', mountWidget)
        if (turnstileWidgetIdRef.current) {
          getTurnstileApi()?.remove(turnstileWidgetIdRef.current)
          turnstileWidgetIdRef.current = null
        }
      }
    }

    return () => {
      cancelled = true
      if (turnstileWidgetIdRef.current) {
        getTurnstileApi()?.remove(turnstileWidgetIdRef.current)
        turnstileWidgetIdRef.current = null
      }
    }
  }, [turnstileEnabled, turnstileSiteKey])

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  function resetTurnstile() {
    if (!turnstileEnabled) return
    setTurnstileToken('')
    if (turnstileWidgetIdRef.current) {
      getTurnstileApi()?.reset(turnstileWidgetIdRef.current)
    }
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()

    // 1. Honeypot check (invisible offscreen field left blank by real users)
    if (form.website.trim().length > 0) {
      setErrorMsg('Submission blocked by spam protection. Please refresh and try again.')
      setStatus('error')
      return
    }

    // 2. Minimum human form-fill dwell check
    if (Date.now() - mountedAtRef.current < CONTACT_LIMITS.MIN_DWELL_MS) {
      setErrorMsg('Please take a moment before submitting the form.')
      setStatus('error')
      return
    }

    // 3. Sanitize and validate field lengths & email format
    const validated = sanitizeAndValidateContactInput(form)
    if (!validated.ok) {
      setErrorMsg(validated.error)
      setStatus('error')
      return
    }

    // 4. Client rate-limit cooldown / hourly cap
    const rateLimit = checkClientSubmissionRateLimit()
    if (!rateLimit.allowed) {
      setErrorMsg(rateLimit.error)
      setStatus('error')
      return
    }

    // 5. Optional Cloudflare Turnstile verification check
    if (turnstileEnabled && !turnstileToken) {
      setErrorMsg('Please complete the security verification check.')
      setStatus('error')
      return
    }

    const clean = validated.data
    setStatus('loading')
    setErrorMsg('')

    const serviceId = readConfiguredEnv(import.meta.env.VITE_EMAILJS_SERVICE_ID)
    const templateId = readConfiguredEnv(import.meta.env.VITE_EMAILJS_TEMPLATE_ID)
    const publicKey = readConfiguredEnv(import.meta.env.VITE_EMAILJS_PUBLIC_KEY)
    const isEmailJsConfigured = Boolean(serviceId && templateId && publicKey)

    const { apiUrl, shouldSkip } = resolveApiBaseUrl(import.meta.env.VITE_API_URL)

    const sendEmailJs = async (): Promise<{ skipped: boolean }> => {
      if (!isEmailJsConfigured) {
        return { skipped: true }
      }
      const { default: emailjs } = await import('@emailjs/browser')
      await emailjs.send(
        serviceId,
        templateId,
        {
          from_name: clean.name,
          from_email: clean.email,
          project_type: clean.projectType,
          message: clean.message,
          to_name: 'Arun',
        },
        publicKey
      )
      return { skipped: false }
    }

    const sendToBackend = async () => {
      if (shouldSkip) return null
      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), 5000)
      try {
        const res = await fetch(`${apiUrl}/api/contact`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: clean.name,
            email: clean.email,
            projectType: clean.projectType,
            message: clean.message,
            website: form.website,
            ...(turnstileToken ? { turnstileToken } : {}),
          }),
          signal: controller.signal,
        })
        if (!res.ok) {
          const payload = await res.json().catch(() => null)
          throw new Error(payload?.error || `HTTP ${res.status}`)
        }
        return res.json()
      } finally {
        clearTimeout(timeoutId)
      }
    }

    const [inboxResult, emailResult, backendResult] = await Promise.allSettled([
      saveSubmission(clean, { deferCooldown: true }),
      sendEmailJs(),
      sendToBackend(),
    ])

    const inboxSaved = inboxResult.status === 'fulfilled'
    const remoteInboxSaved =
      inboxResult.status === 'fulfilled' && Boolean(inboxResult.value?.persistedRemotely)
    const emailSent = emailResult.status === 'fulfilled' && !emailResult.value?.skipped
    const backendSaved = backendResult.status === 'fulfilled' && backendResult.value !== null

    const anyRemoteConfigured = isSupabaseConfigured || isEmailJsConfigured || !shouldSkip
    const anyRemoteSucceeded = remoteInboxSaved || emailSent || backendSaved
    const delivered = anyRemoteSucceeded || (!anyRemoteConfigured && inboxSaved)

    if (emailResult.status === 'rejected') {
      console.warn('EmailJS delivery skipped/failed:', emailResult.reason)
    }

    if (!delivered) {
      const inboxReason =
        inboxResult.status === 'rejected' &&
        inboxResult.reason instanceof Error &&
        inboxResult.reason.message
          ? inboxResult.reason.message
          : ''
      const backendReason =
        backendResult.status === 'rejected' &&
        backendResult.reason instanceof Error &&
        backendResult.reason.name !== 'AbortError' &&
        !backendResult.reason.message.includes('Failed to fetch')
          ? backendResult.reason.message
          : ''
      setErrorMsg(
        inboxReason ||
          backendReason ||
          'Could not send the message. Please check your connection and try again.'
      )
      setStatus('error')
      resetTurnstile()
      return
    }

    recordClientSubmissionRateLimit()
    setStatus('success')
    setForm({
      ...INITIAL_STATE,
      projectType: preselectedProjectType || INITIAL_STATE.projectType,
    })
    mountedAtRef.current = Date.now()
    resetTurnstile()

    setTimeout(() => {
      setStatus((s) => (s !== 'error' ? 'idle' : s))
    }, 5000)
  }

  return {
    form,
    status,
    errorMsg,
    handleChange,
    handleSubmit,
    turnstileEnabled,
    turnstileContainerRef,
  }
}
