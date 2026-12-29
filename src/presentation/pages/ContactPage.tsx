'use client'
import { submitContactAction } from '@/app/contact/action'
import type { SocialAccountDTO } from '@/src/application/dtos/socialAccount/SocialAccountDTO'
import { useState } from 'react'
import { ContactForm } from '../molecules/ContactForm'
import { ContactSuccess } from '../molecules/ContactSuccess'
import { LiveCodePreview } from '../molecules/LiveCodePreview'
import { SnakeCaptchaGate } from '../organisms/SnakeCaptchaGate'
import type { SidebarItem } from '../organisms/Sidebar'
import { VSCodeLayout } from '../templates/VSCodeLayout'

// =============================================================================
// ContactPage — Page
// Two panel layout: form left, live code preview right.
// Owns all form state, validation, and success state.
// Sidebar: contacts + find-me-also-in sections, built from real /social data.
// =============================================================================

// Social accounts are a generic name+url pair on the backend — there's no
// separate "email"/"phone" field. Convention: mailto:/tel: URLs are personal
// contact methods, everything else is a social profile link. This lets the
// admin manage both from the same Social CRUD without a schema change.
function toSidebarItems(accounts: SocialAccountDTO[]): SidebarItem[] {
    const contacts: SidebarItem[] = []
    const socials:  SidebarItem[] = []

    for (const account of accounts) {
        if (account.url.startsWith('mailto:')) {
            contacts.push({ label: account.url.slice('mailto:'.length), href: account.url, icon: '✉' })
        } else if (account.url.startsWith('tel:')) {
            contacts.push({ label: account.url.slice('tel:'.length), href: account.url, icon: '📞' })
        } else {
            socials.push({ label: account.name, href: account.url, icon: '↗', external: true })
        }
    }

    const items: SidebarItem[] = []
    if (contacts.length > 0) items.push({ label: 'contacts',         href: '#', children: contacts })
    if (socials.length  > 0) items.push({ label: 'find-me-also-in',  href: '#', children: socials })
    return items
}

interface FormErrors {
    name?:      string
    email?:     string
    message?:   string
    turnstile?: string
}

function validateEmail(email: string): boolean {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

interface Props {
    socialAccounts: SocialAccountDTO[]
}

export function ContactPage({ socialAccounts }: Props) {
    const sidebarItems = toSidebarItems(socialAccounts)

    const [name,            setName]            = useState('')
    const [email,           setEmail]           = useState('')
    const [message,         setMessage]         = useState('')
    const [turnstileToken,  setTurnstileToken]  = useState<string | null>(null)
    const [snakeProofToken, setSnakeProofToken] = useState<string | null>(null)
    const [errors,          setErrors]          = useState<FormErrors>({})
    const [submitting,      setSubmitting]      = useState(false)
    const [submitted,       setSubmitted]       = useState(false)

    function validate(): boolean {
        const newErrors: FormErrors = {}
        if (!name.trim())               newErrors.name      = 'Name is required'
        if (!email.trim())              newErrors.email     = 'Email is required'
        else if (!validateEmail(email)) newErrors.email     = 'Wrong email address'
        if (!message.trim())            newErrors.message   = 'Message is required'
        else if (message.length < 10)   newErrors.message   = 'Message needs at least 10 characters'
        if (!turnstileToken)            newErrors.turnstile = 'Please complete the verification'
        setErrors(newErrors)
        return Object.keys(newErrors).length === 0
    }

    async function handleSubmit() {
        if (!validate()) return
        if (!snakeProofToken) return // shouldn't happen — the gate blocks getting here without one
        setSubmitting(true)
        try {
            const result = await submitContactAction({
                name,
                email,
                message,
                turnstileToken: turnstileToken!,
                snakeProofToken,
            })

            if (result.success) {
                setSubmitted(true)
            } else {
                // We don't know which field the backend's message maps to
                // (400s can be name/email/message length violations, 429 is
                // rate limiting, or either anti-bot check failing, 5xx is a
                // server failure) — surface it as a form-level message
                // rather than guessing a field.
                setErrors({ message: result.error })
                // Neither token can safely be assumed reusable after any
                // failure — force fresh ones on retry, same reasoning as
                // Turnstile's already had: simpler and fails safe, even
                // though it occasionally means replaying the game for an
                // unrelated failure (e.g. a backend validation error).
                setTurnstileToken(null)
                setSnakeProofToken(null)
            }
        } catch {
            setErrors({ message: 'Could not reach the server. Please check your connection and try again.' })
            setTurnstileToken(null)
            setSnakeProofToken(null)
        } finally {
            setSubmitting(false)
        }
    }

    function handleReset() {
        setName('')
        setEmail('')
        setMessage('')
        setTurnstileToken(null)
        setSnakeProofToken(null)
        setErrors({})
        setSubmitted(false)
    }

    function handleNameChange(v: string) {
        setName(v)
        if (errors.name) setErrors((e) => ({ ...e, name: undefined }))
    }
    function handleEmailChange(v: string) {
        setEmail(v)
        if (errors.email) setErrors((e) => ({ ...e, email: undefined }))
    }
    function handleMessageChange(v: string) {
        setMessage(v)
        if (errors.message) setErrors((e) => ({ ...e, message: undefined }))
    }

    return (
        <VSCodeLayout activeTab="contact" sidebarItems={sidebarItems}>
        <div className="flex flex-col lg:flex-row lg:h-full lg:overflow-hidden">

            {/* ── Left — form panel ────────────────────────────── */}
            <section className="flex-1 flex items-center justify-center p-4 sm:p-6 lg:p-10 lg:overflow-y-auto">
            {submitted ? (
                <ContactSuccess onReset={handleReset} />
            ) : !snakeProofToken ? (
                <div className="flex flex-col items-center w-full">
                    {/* After a failed send the form is replaced by the gate (both anti-bot
                        tokens are single-use), so say why — don't make them replay to find out. */}
                    {errors.message && (
                        <div role="alert" className="w-full max-w-sm text-center border border-red-500/40 rounded-lg p-3 mt-2">
                            <p className="font-mono text-xs text-red-500">{errors.message}</p>
                            <p className="font-mono text-[11px] text-(--text-muted) mt-1">
                                {'// your message was not sent — what you typed is kept, beat the game again to retry'}
                            </p>
                        </div>
                    )}
                    <SnakeCaptchaGate onVerified={setSnakeProofToken} />
                </div>
            ) : (
                <ContactForm
                name={name}
                email={email}
                message={message}
                errors={errors}
                submitting={submitting}
                hasTurnstileToken={Boolean(turnstileToken)}
                onNameChange={handleNameChange}
                onEmailChange={handleEmailChange}
                onMessageChange={handleMessageChange}
                onTurnstileSuccess={(token) => {
                    setTurnstileToken(token)
                    if (errors.turnstile) setErrors((e) => ({ ...e, turnstile: undefined }))
                }}
                onTurnstileExpire={() => setTurnstileToken(null)}
                onSubmit={handleSubmit}
                />
            )}
            </section>

            {/* ── Right — live code preview ─────────────────────── */}
            <section className="w-full lg:w-[45%] shrink-0 lg:overflow-hidden">
            <LiveCodePreview
                name={submitted ? '' : name}
                email={submitted ? '' : email}
                message={submitted ? '' : message}
            />
            </section>

        </div>
        </VSCodeLayout>
    )
}