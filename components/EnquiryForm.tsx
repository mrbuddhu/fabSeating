'use client'

import { useRef, useState } from 'react'
import { trackEvent, trackConversion } from '@/lib/analytics'
import { cn } from '@/lib/utils'

interface EnquiryFormProps {
  productId?: string
  projectId?: string
  originPage?: string
  className?: string
  nameLabel?: string
  emailLabel?: string
  phoneLabel?: string
  messageLabel?: string
  buttonLabel?: string
}

// Used when the site has no Resend key. FormSubmit only accepts browser requests,
// and the inbox must click FormSubmit's one-time activation email before enquiries arrive.
async function sendWithFormSubmit(
  fallback: { to: string; subject: string; message: string },
  formData: { name: string; email: string; phone: string },
  signal: AbortSignal,
) {
  const response = await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(fallback.to)}`, {
    method: 'POST',
    signal,
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({
      name: formData.name,
      email: formData.email,
      phone: formData.phone,
      message: fallback.message,
      _subject: fallback.subject,
      _captcha: 'false',
      _template: 'box',
    }),
  })
  const payload = (await response.json().catch(() => null)) as { success?: boolean | string } | null
  return payload?.success === true || payload?.success === 'true'
}

export function EnquiryForm({
  productId,
  projectId,
  originPage,
  className,
  nameLabel = 'Name',
  emailLabel = 'Email',
  phoneLabel = 'Phone',
  messageLabel = 'Message',
  buttonLabel = 'Send Enquiry',
}: EnquiryFormProps) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    message: '',
    company: '',
  })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle')
  const submitting = useRef(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (submitting.current) return
    submitting.current = true
    setIsSubmitting(true)
    setSubmitStatus('idle')
    const controller = new AbortController()
    const timeout = window.setTimeout(() => controller.abort(), 30000)

    try {
      const response = await fetch('/api/enquiry', {
        method: 'POST',
        signal: controller.signal,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          productId,
          projectId,
          originPage: originPage || window.location.pathname,
        }),
      })

      const result = response.ok ? await response.json().catch(() => null) : null
      const sent = result?.success === true || (result?.fallback ? await sendWithFormSubmit(result.fallback, formData, controller.signal) : false)

      if (sent) {
        setSubmitStatus('success')
        setFormData({ name: '', email: '', phone: '', message: '', company: '' })
        trackConversion('enquiry_submitted', { productId, projectId, originPage })
        trackEvent('enquiry_submitted', { productId, projectId, originPage })
      } else {
        setSubmitStatus('error')
      }
    } catch (error) {
      setSubmitStatus('error')
    } finally {
      window.clearTimeout(timeout)
      submitting.current = false
      setIsSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className={cn('space-y-4', className)}>
      <div className="absolute -left-[9999px] h-0 overflow-hidden" aria-hidden="true">
        <label htmlFor="company">Company</label>
        <input
          type="text"
          id="company"
          name="company"
          tabIndex={-1}
          autoComplete="off"
          value={formData.company}
          onChange={(e) => setFormData({ ...formData, company: e.target.value })}
        />
      </div>
      <div>
        <label htmlFor="name" className="block text-sm font-medium mb-2">
          {nameLabel} *
        </label>
        <input
          type="text"
          id="name"
          required
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          className="w-full px-4 py-2.5 border border-primary-300 focus:outline-none focus:ring-2 focus:ring-primary-950 focus:border-transparent"
        />
      </div>

      <div>
        <label htmlFor="email" className="block text-sm font-medium mb-2">
          {emailLabel} *
        </label>
        <input
          type="email"
          id="email"
          required
          value={formData.email}
          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
          className="w-full px-4 py-2.5 border border-primary-300 focus:outline-none focus:ring-2 focus:ring-primary-950 focus:border-transparent"
        />
      </div>

      <div>
        <label htmlFor="phone" className="block text-sm font-medium mb-2">
          {phoneLabel} *
        </label>
        <input
          type="tel"
          id="phone"
          required
          value={formData.phone}
          onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
          className="w-full px-4 py-2.5 border border-primary-300 focus:outline-none focus:ring-2 focus:ring-primary-950 focus:border-transparent"
        />
      </div>

      <div>
        <label htmlFor="message" className="block text-sm font-medium mb-2">
          {messageLabel} *
        </label>
        <textarea
          id="message"
          required
          rows={3}
          value={formData.message}
          onChange={(e) => setFormData({ ...formData, message: e.target.value })}
          className="w-full px-4 py-2.5 border border-primary-300 focus:outline-none focus:ring-2 focus:ring-primary-950 focus:border-transparent resize-none"
        />
      </div>

      {submitStatus === 'success' && (
        <div className="p-4 bg-green-50 text-green-800 text-sm">
          Thank you! We&apos;ll get back to you soon.
        </div>
      )}

      {submitStatus === 'error' && (
        <div className="p-4 bg-red-50 text-red-800 text-sm">
          We couldn&apos;t send that just now. Email info@fabseating.com or message us on WhatsApp.
        </div>
      )}

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full px-8 py-3 bg-primary-950 text-primary-50 hover:bg-primary-900 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isSubmitting ? 'Submitting...' : buttonLabel}
      </button>
    </form>
  )
}

