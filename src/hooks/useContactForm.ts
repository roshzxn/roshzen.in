import { useEffect, useState } from 'react'
import emailjs from '@emailjs/browser'
import { saveSubmission } from '../private-links/lib/submissionService'
import { resolveApiBaseUrl } from '../utils/urlUtils'

export interface ContactFormState {
  name: string
  email: string
  projectType: string
  message: string
}

const INITIAL_STATE: ContactFormState = {
  name: '',
  email: '',
  projectType: 'Portfolio website',
  message: '',
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function useContactForm(preselectedProjectType?: string) {
  const [form, setForm] = useState<ContactFormState>(() => ({
    ...INITIAL_STATE,
    projectType: preselectedProjectType || INITIAL_STATE.projectType,
  }))
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const [errorMsg, setErrorMsg] = useState('')

  useEffect(() => {
    if (preselectedProjectType) {
      setForm((prev) => ({ ...prev, projectType: preselectedProjectType }))
    }
  }, [preselectedProjectType])

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const trimmedName = form.name.trim()
    const trimmedEmail = form.email.trim()
    const trimmedMessage = form.message.trim()

    if (!trimmedName || !trimmedEmail || !trimmedMessage) {
      setErrorMsg('Please complete all required fields.')
      setStatus('error')
      return
    }
    if (!EMAIL_RE.test(trimmedEmail)) {
      setErrorMsg('Please enter a valid email address.')
      setStatus('error')
      return
    }

    setStatus('loading')
    setErrorMsg('')

    const serviceId = import.meta.env.VITE_EMAILJS_SERVICE_ID || 'service_eo8uktg'
    const templateId = import.meta.env.VITE_EMAILJS_TEMPLATE_ID || 'template_mlzrdgm'
    const publicKey = import.meta.env.VITE_EMAILJS_PUBLIC_KEY || 'rhqTqDs_ZjQQv3mBy'

    const { apiUrl, shouldSkip } = resolveApiBaseUrl(import.meta.env.VITE_API_URL)

    const sendToBackend = async () => {
      if (shouldSkip) return null
      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), 3500)
      try {
        const res = await fetch(`${apiUrl}/api/contact`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: trimmedName,
            email: trimmedEmail,
            projectType: form.projectType,
            message: trimmedMessage,
          }),
          signal: controller.signal,
        })
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        return res.json()
      } finally {
        clearTimeout(timeoutId)
      }
    }

    const [inboxResult, emailResult, backendResult] = await Promise.allSettled([
      saveSubmission({
        name: trimmedName,
        email: trimmedEmail,
        projectType: form.projectType,
        message: trimmedMessage,
      }),
      emailjs.send(
        serviceId,
        templateId,
        {
          from_name: trimmedName,
          from_email: trimmedEmail,
          project_type: form.projectType,
          message: trimmedMessage,
          to_name: 'Arun',
        },
        publicKey
      ),
      sendToBackend(),
    ])

    if (emailResult.status === 'rejected') {
      console.error('EmailJS Error:', emailResult.reason)
      const savedSomewhere =
        inboxResult.status === 'fulfilled' ||
        (backendResult.status === 'fulfilled' && backendResult.value !== null)
      setErrorMsg(
        savedSomewhere
          ? 'Saved to portfolio inbox, but email delivery failed. Please check your connection or email arunroshan1003@gmail.com directly.'
          : 'Could not send the message. Please check your connection and try again.'
      )
      setStatus('error')
      return
    }

    setStatus('success')
    setForm(INITIAL_STATE)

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
  }
}
