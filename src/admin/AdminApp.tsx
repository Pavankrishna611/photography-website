import { useCallback, useEffect, useMemo, useState } from 'react'
import type { ChangeEvent, FormEvent } from 'react'
import type { Session } from '@supabase/supabase-js'
import { digitsOnly, isWhatsAppConfigured } from '../content/enquiry'
import { filmCategories } from '../content/films'
import { portfolioCategories } from '../content/portfolio'
import { preWeddingCategories } from '../content/prewedding'
import {
  defaultSettings,
  invalidateLiveContentCache,
  seedDefaultsToSupabase,
} from '../lib/contentStore'
import { deleteMediaByUrl, uploadMediaImage } from '../lib/mediaUpload'
import { isSupabaseConfigured, supabase } from '../lib/supabase'
import type {
  EnquiryRow,
  EnquiryStatus,
  FilmRow,
  PhotoRow,
  PhotoSection,
  ServiceRow,
  SiteSettingsRow,
} from '../lib/supabase'
import '../styles/tokens.css'
import '../styles/admin.css'

type AdminTab = 'enquiries' | 'photos' | 'films' | 'services' | 'settings'

const SECTION_META: { id: PhotoSection; label: string; folder: string }[] = [
  { id: 'frames', label: 'Ch. 3 Frames', folder: 'frames' },
  { id: 'portfolio', label: 'Ch. 4 Portfolio', folder: 'portfolio' },
  { id: 'prewedding', label: 'Ch. 6 DomeGallery', folder: 'prewedding' },
  { id: 'about', label: 'Ch. 8 About', folder: 'about' },
]

const STATUS_OPTIONS: EnquiryStatus[] = ['new', 'contacted', 'booked', 'archived']

function categoryOptionsForSection(section: PhotoSection): { id: string; label: string }[] {
  if (section === 'portfolio') return portfolioCategories.map((c) => ({ id: c.id, label: c.label }))
  if (section === 'prewedding') return preWeddingCategories.map((c) => ({ id: c.id, label: c.label }))
  if (section === 'frames') {
    return [
      { id: 'bride', label: 'Bridal Portrait' },
      { id: 'groom', label: 'Groom Portrait' },
      { id: 'couple', label: 'Couple Portrait' },
      { id: 'ceremony', label: 'Wedding Ritual' },
      { id: 'candid', label: 'Candid Moment' },
      { id: 'details', label: 'Floral & Brass' },
      { id: 'cinematic', label: 'Featured Frame' },
    ]
  }
  return [
    { id: 'The Craft', label: 'The Craft' },
    { id: 'The Lens', label: 'The Lens' },
  ]
}

function formatDateTime(iso: string): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return iso
  return date.toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function buildReplyWhatsApp(phone: string, name: string, eventLabel: string): string | null {
  const digits = digitsOnly(phone)
  if (digits.length < 10) return null
  const normalized = digits.length === 10 ? `91${digits}` : digits.replace(/^0+/, '')
  const msg = `Hello ${name}, thank you for contacting Justin Dev Photography${
    eventLabel ? ` about your ${eventLabel}` : ''
  }. I would love to discuss your celebration!`
  return `https://wa.me/${normalized}?text=${encodeURIComponent(msg)}`
}

export default function AdminApp() {
  const [session, setSession] = useState<Session | null>(null)
  const [authReady, setAuthReady] = useState(!isSupabaseConfigured)
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null)
  const [tab, setTab] = useState<AdminTab>('enquiries')

  const [enquiries, setEnquiries] = useState<EnquiryRow[]>([])
  const [photos, setPhotos] = useState<PhotoRow[]>([])
  const [films, setFilms] = useState<FilmRow[]>([])
  const [services, setServices] = useState<ServiceRow[]>([])
  const [settings, setSettings] = useState<SiteSettingsRow>({
    id: 1,
    brand_name: defaultSettings.brandName,
    brand_discipline: defaultSettings.brandDiscipline,
    brand_tagline: defaultSettings.brandTagline,
    whatsapp_number: defaultSettings.whatsappNumber,
    location: defaultSettings.location,
    coverage: defaultSettings.coverage,
    hero_image_url: defaultSettings.heroImageUrl,
    floral_bg_url: defaultSettings.floralBgUrl,
  })

  const [loadingData, setLoadingData] = useState(false)
  const [seeding, setSeeding] = useState(false)
  const [toast, setToast] = useState<{ text: string; error?: boolean } | null>(null)

  const notify = useCallback((text: string, error = false) => {
    setToast({ text, error })
  }, [])

  useEffect(() => {
    if (!toast) return
    const t = window.setTimeout(() => setToast(null), 3400)
    return () => window.clearTimeout(t)
  }, [toast])

  useEffect(() => {
    document.body.classList.add('is-admin')
    document.title = 'Admin — Justin Dev Photography'
    return () => {
      document.body.classList.remove('is-admin')
    }
  }, [])

  // Track Supabase auth session
  useEffect(() => {
    if (!supabase) return
    let active = true
    supabase.auth.getSession().then(({ data }) => {
      if (!active) return
      setSession(data.session)
      setAuthReady(true)
    })
    const { data: sub } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession)
      if (!nextSession) setIsAdmin(null)
    })
    return () => {
      active = false
      sub.subscription.unsubscribe()
    }
  }, [])

  // Verify user is listed in public.admin_users
  useEffect(() => {
    if (!supabase || !session?.user) {
      setIsAdmin(null)
      return
    }
    let active = true
    supabase
      .from('admin_users')
      .select('user_id')
      .eq('user_id', session.user.id)
      .maybeSingle()
      .then(({ data, error }) => {
        if (!active) return
        if (error) {
          setIsAdmin(false)
          return
        }
        setIsAdmin(Boolean(data))
      })
    return () => {
      active = false
    }
  }, [session])

  const loadAll = useCallback(async () => {
    if (!supabase || !isAdmin) return
    setLoadingData(true)
    try {
      const [enqRes, photoRes, filmRes, svcRes, setRes] = await Promise.all([
        supabase.from('enquiries').select('*').order('created_at', { ascending: false }),
        supabase.from('photos').select('*').order('sort_order', { ascending: true }),
        supabase.from('films').select('*').order('sort_order', { ascending: true }),
        supabase.from('services').select('*').order('order_index', { ascending: true }),
        supabase.from('site_settings').select('*').eq('id', 1).maybeSingle(),
      ])
      if (enqRes.error) throw enqRes.error
      if (photoRes.error) throw photoRes.error
      if (filmRes.error) throw filmRes.error
      if (svcRes.error) throw svcRes.error

      setEnquiries((enqRes.data ?? []) as EnquiryRow[])
      setPhotos((photoRes.data ?? []) as PhotoRow[])
      setFilms((filmRes.data ?? []) as FilmRow[])
      setServices((svcRes.data ?? []) as ServiceRow[])
      if (setRes.data) setSettings(setRes.data as SiteSettingsRow)
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to load data from Supabase.', true)
    } finally {
      setLoadingData(false)
    }
  }, [isAdmin, notify])

  useEffect(() => {
    if (isAdmin) loadAll()
  }, [isAdmin, loadAll])

  const handleSeed = async () => {
    setSeeding(true)
    try {
      await seedDefaultsToSupabase()
      await loadAll()
      notify('Current site photos, films, services, and settings copied into Supabase.')
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Seeding failed.', true)
    } finally {
      setSeeding(false)
    }
  }

  const handleSignOut = async () => {
    if (!supabase) return
    await supabase.auth.signOut()
    setIsAdmin(null)
  }

  const newEnquiryCount = useMemo(
    () => enquiries.filter((e) => e.status === 'new').length,
    [enquiries],
  )
  const dbEmpty = !loadingData && photos.length === 0 && films.length === 0 && services.length === 0

  if (!isSupabaseConfigured) {
    return <SetupGuide />
  }

  if (!authReady) {
    return (
      <div className="adm-shell">
        <div className="adm-gate">
          <p className="adm-eyebrow">Connecting to Studio Backend…</p>
        </div>
      </div>
    )
  }

  if (!session) {
    return <LoginView />
  }

  if (isAdmin === null) {
    return (
      <div className="adm-shell">
        <div className="adm-gate">
          <p className="adm-eyebrow">Verifying admin access…</p>
        </div>
      </div>
    )
  }

  if (!isAdmin) {
    return (
      <NotAdminView
        userId={session.user.id}
        email={session.user.email ?? ''}
        onSignOut={handleSignOut}
        onRetry={() => {
          setIsAdmin(null)
          supabase
            ?.from('admin_users')
            .select('user_id')
            .eq('user_id', session.user.id)
            .maybeSingle()
            .then(({ data }) => setIsAdmin(Boolean(data)))
        }}
      />
    )
  }

  return (
    <div className="adm-shell">
      <header className="adm-header">
        <div className="adm-header__inner">
          <a href="/" className="adm-brand" title="Open live website">
            <span className="adm-brand__name">Justin Dev</span>
            <span className="adm-brand__tag">Studio Admin</span>
          </a>

          <div className="adm-header__actions">
            <button
              type="button"
              className="adm-btn adm-btn--sm"
              onClick={handleSeed}
              disabled={seeding}
              title="Import the website's current default photos, films, services, and settings into Supabase"
            >
              {seeding ? 'Importing…' : 'Import Site Defaults'}
            </button>
            <a href="/" target="_blank" rel="noopener noreferrer" className="adm-btn adm-btn--ghost adm-btn--sm">
              View Site ↗
            </a>
            <button type="button" className="adm-btn adm-btn--ghost adm-btn--sm" onClick={handleSignOut}>
              Sign Out
            </button>
          </div>
        </div>

        <nav className="adm-nav" aria-label="Admin sections">
          {(
            [
              { id: 'enquiries', label: 'Enquiries', badge: newEnquiryCount },
              { id: 'photos', label: 'Photos' },
              { id: 'films', label: 'Films & YouTube' },
              { id: 'services', label: 'Services' },
              { id: 'settings', label: 'Settings' },
            ] as { id: AdminTab; label: string; badge?: number }[]
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              className={`adm-tab${tab === item.id ? ' is-active' : ''}`}
              onClick={() => setTab(item.id)}
            >
              <span>{item.label}</span>
              {Boolean(item.badge) && <span className="adm-badge">{item.badge}</span>}
            </button>
          ))}
        </nav>
      </header>

      <main className="adm-main">
        {dbEmpty && (
          <div className="adm-banner">
            <div>
              <strong style={{ color: '#fffbf2', display: 'block', marginBottom: 2 }}>
                Your Supabase tables are ready — import current content in one click
              </strong>
              <span style={{ color: 'rgba(243,234,219,0.72)', fontSize: 13 }}>
                Copies all existing photos, films, services, and settings so you can edit or replace them immediately.
              </span>
            </div>
            <button
              type="button"
              className="adm-btn adm-btn--primary"
              onClick={handleSeed}
              disabled={seeding}
            >
              {seeding ? 'Importing…' : 'Seed Current Site Data'}
            </button>
          </div>
        )}

        {tab === 'enquiries' && (
          <EnquiriesTab
            enquiries={enquiries}
            setEnquiries={setEnquiries}
            notify={notify}
            onRefresh={loadAll}
          />
        )}
        {tab === 'photos' && (
          <PhotosTab photos={photos} setPhotos={setPhotos} notify={notify} />
        )}
        {tab === 'films' && <FilmsTab films={films} setFilms={setFilms} notify={notify} />}
        {tab === 'services' && (
          <ServicesTab services={services} setServices={setServices} notify={notify} />
        )}
        {tab === 'settings' && (
          <SettingsTab settings={settings} setSettings={setSettings} notify={notify} />
        )}
      </main>

      {toast && (
        <div className={`adm-toast${toast.error ? ' is-error' : ''}`} role="status">
          {toast.text}
        </div>
      )}
    </div>
  )
}

/* ==========================================================================
   Gate Screens
   ========================================================================== */

function SetupGuide() {
  const envSnippet = `VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co\nVITE_SUPABASE_ANON_KEY=YOUR_PUBLIC_ANON_KEY`
  const [copied, setCopied] = useState(false)

  const copyEnv = async () => {
    try {
      await navigator.clipboard.writeText(envSnippet)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      // Clipboard may be blocked
    }
  }

  return (
    <div className="adm-shell">
      <div className="adm-gate">
        <div className="adm-gate__card">
          <p className="adm-eyebrow">Justin Dev Photography · Admin Setup</p>
          <h1 className="adm-title">
            Connect your <em>Supabase</em> project
          </h1>
          <p className="adm-sub">
            The admin dashboard is built and ready. Complete these 4 quick steps to activate live
            login, photo uploads, YouTube film links, and the enquiries inbox.
          </p>

          <ol className="adm-steps">
            <li className="adm-step">
              <span className="adm-step__num">1</span>
              <div>
                <strong>Create a free Supabase project</strong>
                <span>Sign in at supabase.com and create a project for Justin Dev Photography.</span>
              </div>
            </li>
            <li className="adm-step">
              <span className="adm-step__num">2</span>
              <div>
                <strong>Run the database schema</strong>
                <span>
                  Open <strong>SQL Editor → New Query</strong>, paste the contents of{' '}
                  <code>supabase/schema.sql</code>, and click Run. This creates all tables, RLS
                  policies, and the <code>media</code> Storage bucket.
                </span>
              </div>
            </li>
            <li className="adm-step">
              <span className="adm-step__num">3</span>
              <div>
                <strong>Create your admin login &amp; grant access</strong>
                <span>
                  Add your email/password under <strong>Authentication → Users → Add user</strong>,
                  then insert your UUID into <code>public.admin_users</code> (SQL snippet is at the
                  bottom of <code>schema.sql</code>).
                </span>
              </div>
            </li>
            <li className="adm-step">
              <span className="adm-step__num">4</span>
              <div>
                <strong>Create <code>.env</code> and restart the dev server</strong>
                <span>
                  Copy <code>.env.example</code> to <code>.env</code> and paste your Project URL and{' '}
                  <code>anon</code> key:
                </span>
                <code className="adm-code">{envSnippet}</code>
                <button
                  type="button"
                  className="adm-btn adm-btn--sm"
                  style={{ marginTop: 8 }}
                  onClick={copyEnv}
                >
                  {copied ? 'Copied!' : 'Copy .env template'}
                </button>
              </div>
            </li>
          </ol>

          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <a href="/" className="adm-btn adm-btn--primary">
              ← Back to Website
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}

function LoginView() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault()
    if (!supabase) return
    setBusy(true)
    setError(null)
    const { error: err } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
    if (err) setError(err.message)
    setBusy(false)
  }

  return (
    <div className="adm-shell">
      <div className="adm-gate">
        <form className="adm-gate__card adm-gate__card--narrow" onSubmit={onSubmit}>
          <p className="adm-eyebrow">Justin Dev Photography</p>
          <h1 className="adm-title">
            Studio <em>Admin</em>
          </h1>
          <p className="adm-sub">Sign in to manage galleries, films, services, and enquiries.</p>

          {error && <div className="adm-alert">{error}</div>}

          <div style={{ display: 'grid', gap: 14, marginBottom: 20 }}>
            <label className="adm-field">
              <span className="adm-label">Email</span>
              <input
                type="email"
                className="adm-input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
              />
            </label>
            <label className="adm-field">
              <span className="adm-label">Password</span>
              <input
                type="password"
                className="adm-input"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="current-password"
              />
            </label>
          </div>

          <div style={{ display: 'flex', gap: 10, alignItems: 'center', justifyContent: 'space-between' }}>
            <a href="/" className="adm-btn adm-btn--ghost">
              ← Site
            </a>
            <button type="submit" className="adm-btn adm-btn--primary" disabled={busy}>
              {busy ? 'Signing in…' : 'Sign In'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

function NotAdminView({
  userId,
  email,
  onSignOut,
  onRetry,
}: {
  userId: string
  email: string
  onSignOut: () => void
  onRetry: () => void
}) {
  const sql = `insert into public.admin_users (user_id, email)\nvalues ('${userId}', '${email}')\non conflict (user_id) do nothing;`
  const [copied, setCopied] = useState(false)

  const copySql = async () => {
    try {
      await navigator.clipboard.writeText(sql)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      // ignore
    }
  }

  return (
    <div className="adm-shell">
      <div className="adm-gate">
        <div className="adm-gate__card">
          <p className="adm-eyebrow">One Final Step</p>
          <h1 className="adm-title">
            Grant <em>Admin</em> Access
          </h1>
          <p className="adm-sub">
            You are signed in as <strong>{email}</strong>, which is not yet in{' '}
            <code>public.admin_users</code>. Run this once in your Supabase SQL Editor:
          </p>
          <code className="adm-code" style={{ marginBottom: 18 }}>
            {sql}
          </code>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
            <button type="button" className="adm-btn" onClick={copySql}>
              {copied ? 'Copied!' : 'Copy SQL'}
            </button>
            <button type="button" className="adm-btn adm-btn--primary" onClick={onRetry}>
              I Ran It — Check Again
            </button>
            <button type="button" className="adm-btn adm-btn--ghost" onClick={onSignOut}>
              Sign Out
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

/* ==========================================================================
   Tab 1: Enquiries Inbox
   ========================================================================== */

function EnquiriesTab({
  enquiries,
  setEnquiries,
  notify,
  onRefresh,
}: {
  enquiries: EnquiryRow[]
  setEnquiries: React.Dispatch<React.SetStateAction<EnquiryRow[]>>
  notify: (msg: string, error?: boolean) => void
  onRefresh: () => Promise<void>
}) {
  const [filter, setFilter] = useState<'all' | EnquiryStatus>('all')
  const [query, setQuery] = useState('')

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return enquiries.filter((item) => {
      if (filter !== 'all' && item.status !== filter) return false
      if (!q) return true
      return (
        item.name.toLowerCase().includes(q) ||
        item.phone.toLowerCase().includes(q) ||
        item.location.toLowerCase().includes(q) ||
        item.event_type_label.toLowerCase().includes(q)
      )
    })
  }, [enquiries, filter, query])

  const updateStatus = async (id: string, status: EnquiryStatus) => {
    if (!supabase) return
    const { error } = await supabase.from('enquiries').update({ status }).eq('id', id)
    if (error) {
      notify(error.message, true)
      return
    }
    setEnquiries((prev) => prev.map((e) => (e.id === id ? { ...e, status } : e)))
    notify(`Marked enquiry as ${status}.`)
  }

  const removeEnquiry = async (id: string) => {
    if (!supabase || !window.confirm('Delete this enquiry permanently?')) return
    const { error } = await supabase.from('enquiries').delete().eq('id', id)
    if (error) {
      notify(error.message, true)
      return
    }
    setEnquiries((prev) => prev.filter((e) => e.id !== id))
    notify('Enquiry deleted.')
  }

  return (
    <section>
      <div className="adm-toolbar">
        <div>
          <h2 className="adm-section-title">Enquiries Inbox</h2>
          <p className="adm-section-sub">
            {enquiries.length} total · {enquiries.filter((e) => e.status === 'new').length} new
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <input
            type="search"
            className="adm-input"
            style={{ width: 220 }}
            placeholder="Search name, phone, city…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button type="button" className="adm-btn adm-btn--ghost" onClick={onRefresh}>
            Refresh
          </button>
        </div>
      </div>

      <div className="adm-pills">
        {(['all', ...STATUS_OPTIONS] as const).map((s) => (
          <button
            key={s}
            type="button"
            className={`adm-pill${filter === s ? ' is-active' : ''}`}
            onClick={() => setFilter(s)}
          >
            {s === 'all' ? 'All' : s}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="adm-empty">
          <strong>No enquiries yet</strong>
          <span>Submissions from Chapter 09 on your website will appear here automatically.</span>
        </div>
      ) : (
        <div className="adm-enq-list">
          {filtered.map((item) => {
            const waReply = buildReplyWhatsApp(item.phone, item.name, item.event_type_label)
            return (
              <article key={item.id} className="adm-card adm-enq-card">
                <div className="adm-enq-top">
                  <div>
                    <h3 className="adm-enq-name">{item.name}</h3>
                    <div className="adm-enq-meta" style={{ marginTop: 4 }}>
                      <span>{item.phone}</span>
                      {item.event_type_label && <span>{item.event_type_label}</span>}
                      {item.event_date && <span>Event: {item.event_date}</span>}
                      {item.location && <span>{item.location}</span>}
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span className={`adm-status-tag adm-status-tag--${item.status}`}>
                      {item.status}
                    </span>
                    <span style={{ fontSize: 12, color: 'rgba(243,234,219,0.52)' }}>
                      {formatDateTime(item.created_at)}
                    </span>
                  </div>
                </div>

                {item.message && <p className="adm-enq-msg">{item.message}</p>}

                <div className="adm-enq-actions">
                  <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                    <span className="adm-label">Status</span>
                    <select
                      className="adm-select"
                      style={{ width: 145, padding: '6px 10px', fontSize: 13 }}
                      value={item.status}
                      onChange={(e) => updateStatus(item.id, e.target.value as EnquiryStatus)}
                    >
                      {STATUS_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt.charAt(0).toUpperCase() + opt.slice(1)}
                        </option>
                      ))}
                    </select>
                  </label>

                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    {waReply && (
                      <a
                        href={waReply}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="adm-btn adm-btn--sm"
                      >
                        Reply on WhatsApp ↗
                      </a>
                    )}
                    <button
                      type="button"
                      className="adm-btn adm-btn--danger adm-btn--sm"
                      onClick={() => removeEnquiry(item.id)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      )}
    </section>
  )
}

/* ==========================================================================
   Tab 2: Photos Manager (Ch. 3, 4, 6 DomeGallery, 8)
   ========================================================================== */

function PhotosTab({
  photos,
  setPhotos,
  notify,
}: {
  photos: PhotoRow[]
  setPhotos: React.Dispatch<React.SetStateAction<PhotoRow[]>>
  notify: (msg: string, error?: boolean) => void
}) {
  const [section, setSection] = useState<PhotoSection>('prewedding')
  const [editing, setEditing] = useState<PhotoRow | null>(null)
  const [isNew, setIsNew] = useState(false)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)

  const sectionPhotos = useMemo(
    () =>
      photos
        .filter((p) => p.section === section)
        .sort((a, b) => a.sort_order - b.sort_order),
    [photos, section],
  )

  const startNew = () => {
    const cats = categoryOptionsForSection(section)
    setIsNew(true)
    setEditing({
      id: `${section}-${Date.now()}`,
      section,
      category: cats[0]?.id ?? '',
      title: '',
      caption: '',
      alt: '',
      src: '',
      width: 1200,
      height: 800,
      sort_order: sectionPhotos.length + 1,
      is_featured: false,
      is_placeholder: false,
    })
  }

  const handleUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file || !editing) return
    setUploading(true)
    try {
      const uploaded = await uploadMediaImage(file, section)
      setEditing((prev) =>
        prev ? { ...prev, src: uploaded.url, width: uploaded.width, height: uploaded.height } : prev,
      )
      notify('Image compressed to WebP and uploaded.')
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Upload failed.', true)
    } finally {
      setUploading(false)
    }
  }

  const savePhoto = async (e: FormEvent) => {
    e.preventDefault()
    if (!supabase || !editing) return
    if (!editing.src.trim()) {
      notify('Please upload an image or enter an image URL.', true)
      return
    }
    setSaving(true)
    const { error } = await supabase.from('photos').upsert(editing, { onConflict: 'id' })
    setSaving(false)
    if (error) {
      notify(error.message, true)
      return
    }
    invalidateLiveContentCache()
    setPhotos((prev) => {
      const exists = prev.some((p) => p.id === editing.id)
      return exists ? prev.map((p) => (p.id === editing.id ? editing : p)) : [...prev, editing]
    })
    setEditing(null)
    notify(isNew ? 'Photo added to gallery.' : 'Photo updated.')
  }

  const movePhoto = async (photo: PhotoRow, delta: -1 | 1) => {
    if (!supabase) return
    const idx = sectionPhotos.findIndex((p) => p.id === photo.id)
    const target = sectionPhotos[idx + delta]
    if (!target) return
    const aOrder = target.sort_order === photo.sort_order ? photo.sort_order + delta : target.sort_order
    const bOrder = photo.sort_order
    const [r1, r2] = await Promise.all([
      supabase.from('photos').update({ sort_order: aOrder }).eq('id', photo.id),
      supabase.from('photos').update({ sort_order: bOrder }).eq('id', target.id),
    ])
    if (r1.error || r2.error) {
      notify((r1.error || r2.error)!.message, true)
      return
    }
    invalidateLiveContentCache()
    setPhotos((prev) =>
      prev.map((p) => {
        if (p.id === photo.id) return { ...p, sort_order: aOrder }
        if (p.id === target.id) return { ...p, sort_order: bOrder }
        return p
      }),
    )
  }

  const deletePhoto = async (photo: PhotoRow) => {
    if (!supabase || !window.confirm(`Remove "${photo.title || photo.id}"?`)) return
    const { error } = await supabase.from('photos').delete().eq('id', photo.id)
    if (error) {
      notify(error.message, true)
      return
    }
    await deleteMediaByUrl(photo.src)
    invalidateLiveContentCache()
    setPhotos((prev) => prev.filter((p) => p.id !== photo.id))
    notify('Photo deleted.')
  }

  return (
    <section>
      <div className="adm-toolbar">
        <div>
          <h2 className="adm-section-title">Photos Manager</h2>
          <p className="adm-section-sub">
            Upload compressed WebP images directly to Supabase Storage or update existing URLs.
          </p>
        </div>
        <button type="button" className="adm-btn adm-btn--primary" onClick={startNew}>
          + Add Photo
        </button>
      </div>

      <div className="adm-pills">
        {SECTION_META.map((s) => (
          <button
            key={s.id}
            type="button"
            className={`adm-pill${section === s.id ? ' is-active' : ''}`}
            onClick={() => {
              setSection(s.id)
              setEditing(null)
            }}
          >
            {s.label} ({photos.filter((p) => p.section === s.id).length})
          </button>
        ))}
      </div>

      {editing && (
        <form className="adm-card adm-editor" onSubmit={savePhoto}>
          <div className="adm-editor__head">
            <h3 className="adm-editor__title">{isNew ? 'Add New Photo' : 'Edit Photo'}</h3>
            <button type="button" className="adm-btn adm-btn--ghost adm-btn--sm" onClick={() => setEditing(null)}>
              Cancel
            </button>
          </div>

          <div className="adm-form-grid">
            <div className="adm-field adm-form-full">
              <span className="adm-label">Image File (Auto-compressed to WebP)</span>
              <div className="adm-upload-row">
                {editing.src && (
                  <img src={editing.src} alt="" className="adm-upload-preview" />
                )}
                <label className="adm-btn adm-file-input">
                  <span>{uploading ? 'Uploading…' : 'Choose Image'}</span>
                  <input type="file" accept="image/*" onChange={handleUpload} disabled={uploading} />
                </label>
                <span style={{ color: 'rgba(243,234,219,0.58)', fontSize: 12 }}>
                  Or paste a URL below ({editing.width} × {editing.height}px)
                </span>
              </div>
            </div>

            <label className="adm-field adm-form-full">
              <span className="adm-label">Image URL</span>
              <input
                type="text"
                className="adm-input"
                value={editing.src}
                onChange={(e) => setEditing({ ...editing, src: e.target.value })}
                placeholder="https://... or /media/..."
                required
              />
            </label>

            <label className="adm-field">
              <span className="adm-label">Title</span>
              <input
                type="text"
                className="adm-input"
                value={editing.title}
                onChange={(e) => setEditing({ ...editing, title: e.target.value })}
              />
            </label>

            <label className="adm-field">
              <span className="adm-label">Category</span>
              <select
                className="adm-select"
                value={editing.category}
                onChange={(e) => setEditing({ ...editing, category: e.target.value })}
              >
                {categoryOptionsForSection(editing.section).map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="adm-field adm-form-full">
              <span className="adm-label">Caption</span>
              <input
                type="text"
                className="adm-input"
                value={editing.caption}
                onChange={(e) => setEditing({ ...editing, caption: e.target.value })}
              />
            </label>

            <label className="adm-field adm-form-full">
              <span className="adm-label">Alt Text (for accessibility &amp; SEO)</span>
              <input
                type="text"
                className="adm-input"
                value={editing.alt}
                onChange={(e) => setEditing({ ...editing, alt: e.target.value })}
              />
            </label>

            <div className="adm-form-full" style={{ display: 'flex', gap: 20, flexWrap: 'wrap' }}>
              <label className="adm-check">
                <input
                  type="checkbox"
                  checked={editing.is_featured}
                  onChange={(e) => setEditing({ ...editing, is_featured: e.target.checked })}
                />
                Featured / Main frame
              </label>
              <label className="adm-check">
                <input
                  type="checkbox"
                  checked={editing.is_placeholder}
                  onChange={(e) => setEditing({ ...editing, is_placeholder: e.target.checked })}
                />
                Mark as placeholder image
              </label>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 18 }}>
            <button type="button" className="adm-btn adm-btn--ghost" onClick={() => setEditing(null)}>
              Cancel
            </button>
            <button type="submit" className="adm-btn adm-btn--primary" disabled={saving || uploading}>
              {saving ? 'Saving…' : 'Save Photo'}
            </button>
          </div>
        </form>
      )}

      {sectionPhotos.length === 0 ? (
        <div className="adm-empty">
          <strong>No photos in this section yet</strong>
          <span>Click "Add Photo" or use "Import Site Defaults" above to manage existing photos.</span>
        </div>
      ) : (
        <div className="adm-photo-grid">
          {sectionPhotos.map((photo, idx) => (
            <article key={photo.id} className="adm-card adm-photo-card">
              <div className="adm-photo-card__media">
                <img src={photo.src} alt={photo.alt || photo.title} loading="lazy" />
                {photo.is_featured && <span className="adm-photo-card__chip">Featured</span>}
              </div>
              <div className="adm-photo-card__body">
                <span className="adm-photo-card__meta">
                  #{idx + 1} · {photo.category}
                </span>
                <h3 className="adm-photo-card__title">{photo.title || photo.id}</h3>
                <span style={{ fontSize: 12, color: 'rgba(243,234,219,0.58)' }}>
                  {photo.width} × {photo.height}px
                  {photo.is_placeholder ? ' · Placeholder' : ''}
                </span>
              </div>
              <div className="adm-photo-card__actions">
                <button
                  type="button"
                  className="adm-btn adm-btn--ghost adm-btn--sm"
                  disabled={idx === 0}
                  onClick={() => movePhoto(photo, -1)}
                  title="Move earlier"
                >
                  ←
                </button>
                <button
                  type="button"
                  className="adm-btn adm-btn--ghost adm-btn--sm"
                  disabled={idx === sectionPhotos.length - 1}
                  onClick={() => movePhoto(photo, 1)}
                  title="Move later"
                >
                  →
                </button>
                <button
                  type="button"
                  className="adm-btn adm-btn--sm"
                  onClick={() => {
                    setIsNew(false)
                    setEditing(photo)
                  }}
                >
                  Edit
                </button>
                <button
                  type="button"
                  className="adm-btn adm-btn--danger adm-btn--sm"
                  onClick={() => deletePhoto(photo)}
                >
                  Delete
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  )
}

/* ==========================================================================
   Tab 3: Films & YouTube Links (Ch. 5)
   ========================================================================== */

function FilmsTab({
  films,
  setFilms,
  notify,
}: {
  films: FilmRow[]
  setFilms: React.Dispatch<React.SetStateAction<FilmRow[]>>
  notify: (msg: string, error?: boolean) => void
}) {
  const [editing, setEditing] = useState<FilmRow | null>(null)
  const [isNew, setIsNew] = useState(false)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)

  const startNew = () => {
    setIsNew(true)
    setEditing({
      id: `film-${Date.now()}`,
      category: filmCategories[0].id,
      title: '',
      description: '',
      src: '',
      poster: '',
      youtube_url: '',
      width: 1280,
      height: 720,
      duration_seconds: 8,
      sort_order: films.length + 1,
      is_placeholder: false,
    })
  }

  const uploadPoster = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file || !editing) return
    setUploading(true)
    try {
      const uploaded = await uploadMediaImage(file, 'posters')
      setEditing((prev) => (prev ? { ...prev, poster: uploaded.url } : prev))
      notify('Poster uploaded.')
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Poster upload failed.', true)
    } finally {
      setUploading(false)
    }
  }

  const saveFilm = async (e: FormEvent) => {
    e.preventDefault()
    if (!supabase || !editing) return
    setSaving(true)
    const payload: FilmRow = {
      ...editing,
      youtube_url: editing.youtube_url?.trim() || null,
    }
    const { error } = await supabase.from('films').upsert(payload, { onConflict: 'id' })
    setSaving(false)
    if (error) {
      notify(error.message, true)
      return
    }
    invalidateLiveContentCache()
    setFilms((prev) => {
      const exists = prev.some((f) => f.id === payload.id)
      return exists ? prev.map((f) => (f.id === payload.id ? payload : f)) : [...prev, payload]
    })
    setEditing(null)
    notify(isNew ? 'Film added.' : 'Film updated.')
  }

  const deleteFilm = async (film: FilmRow) => {
    if (!supabase || !window.confirm(`Delete "${film.title}"?`)) return
    const { error } = await supabase.from('films').delete().eq('id', film.id)
    if (error) {
      notify(error.message, true)
      return
    }
    invalidateLiveContentCache()
    setFilms((prev) => prev.filter((f) => f.id !== film.id))
    notify('Film deleted.')
  }

  return (
    <section>
      <div className="adm-toolbar">
        <div>
          <h2 className="adm-section-title">Films &amp; YouTube Links</h2>
          <p className="adm-section-sub">
            Update Chapter 05 preview clips, posters, and real YouTube URLs.
          </p>
        </div>
        <button type="button" className="adm-btn adm-btn--primary" onClick={startNew}>
          + Add Film
        </button>
      </div>

      {editing && (
        <form className="adm-card adm-editor" onSubmit={saveFilm}>
          <div className="adm-editor__head">
            <h3 className="adm-editor__title">{isNew ? 'Add Film' : 'Edit Film'}</h3>
            <button type="button" className="adm-btn adm-btn--ghost adm-btn--sm" onClick={() => setEditing(null)}>
              Cancel
            </button>
          </div>

          <div className="adm-form-grid">
            <label className="adm-field">
              <span className="adm-label">Title</span>
              <input
                type="text"
                className="adm-input"
                value={editing.title}
                onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                required
              />
            </label>

            <label className="adm-field">
              <span className="adm-label">Category</span>
              <select
                className="adm-select"
                value={editing.category}
                onChange={(e) => setEditing({ ...editing, category: e.target.value })}
              >
                {filmCategories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="adm-field adm-form-full">
              <span className="adm-label">YouTube URL (for "Watch on YouTube ↗")</span>
              <input
                type="url"
                className="adm-input"
                value={editing.youtube_url ?? ''}
                onChange={(e) => setEditing({ ...editing, youtube_url: e.target.value })}
                placeholder="https://www.youtube.com/watch?v=..."
              />
            </label>

            <label className="adm-field adm-form-full">
              <span className="adm-label">Preview Video URL (.mp4)</span>
              <input
                type="text"
                className="adm-input"
                value={editing.src}
                onChange={(e) => setEditing({ ...editing, src: e.target.value })}
                placeholder="/media/films/hl-1.mp4 or CDN URL"
              />
            </label>

            <div className="adm-field adm-form-full">
              <span className="adm-label">Poster Image</span>
              <div className="adm-upload-row">
                {editing.poster && (
                  <img src={editing.poster} alt="" className="adm-upload-preview" />
                )}
                <label className="adm-btn adm-file-input">
                  <span>{uploading ? 'Uploading…' : 'Upload Poster'}</span>
                  <input type="file" accept="image/*" onChange={uploadPoster} disabled={uploading} />
                </label>
                <input
                  type="text"
                  className="adm-input"
                  style={{ flex: 1, minWidth: 220 }}
                  value={editing.poster}
                  onChange={(e) => setEditing({ ...editing, poster: e.target.value })}
                  placeholder="/media/films/posters/hl-1.jpg"
                />
              </div>
            </div>

            <label className="adm-field adm-form-full">
              <span className="adm-label">Description</span>
              <textarea
                className="adm-textarea"
                value={editing.description}
                onChange={(e) => setEditing({ ...editing, description: e.target.value })}
              />
            </label>

            <label className="adm-field">
              <span className="adm-label">Duration (seconds)</span>
              <input
                type="number"
                min={1}
                className="adm-input"
                value={editing.duration_seconds}
                onChange={(e) =>
                  setEditing({ ...editing, duration_seconds: Number(e.target.value) || 8 })
                }
              />
            </label>

            <label className="adm-check" style={{ alignSelf: 'end', paddingBottom: 10 }}>
              <input
                type="checkbox"
                checked={editing.is_placeholder}
                onChange={(e) => setEditing({ ...editing, is_placeholder: e.target.checked })}
              />
              Mark as placeholder film
            </label>
          </div>

          <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 18 }}>
            <button type="button" className="adm-btn adm-btn--ghost" onClick={() => setEditing(null)}>
              Cancel
            </button>
            <button type="submit" className="adm-btn adm-btn--primary" disabled={saving || uploading}>
              {saving ? 'Saving…' : 'Save Film'}
            </button>
          </div>
        </form>
      )}

      {films.length === 0 ? (
        <div className="adm-empty">
          <strong>No films in Supabase yet</strong>
          <span>Use "Import Site Defaults" above or click "+ Add Film".</span>
        </div>
      ) : (
        <div className="adm-row-list">
          {films.map((film) => (
            <article key={film.id} className="adm-card adm-row-card">
              <div className="adm-row-card__thumb">
                {film.poster ? <img src={film.poster} alt="" /> : 'No poster'}
              </div>
              <div>
                <h3 className="adm-row-card__title">{film.title}</h3>
                <p className="adm-row-card__desc">{film.description}</p>
                <div className="adm-row-card__meta">
                  <span>{film.category}</span>
                  <span>{film.duration_seconds}s</span>
                  <span>{film.youtube_url ? 'YouTube linked' : 'No YouTube URL yet'}</span>
                </div>
              </div>
              <div className="adm-row-card__actions">
                <button
                  type="button"
                  className="adm-btn adm-btn--sm"
                  onClick={() => {
                    setIsNew(false)
                    setEditing(film)
                  }}
                >
                  Edit
                </button>
                <button
                  type="button"
                  className="adm-btn adm-btn--danger adm-btn--sm"
                  onClick={() => deleteFilm(film)}
                >
                  Delete
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  )
}

/* ==========================================================================
   Tab 4: Services (Ch. 7 Seven Lamps)
   ========================================================================== */

function ServicesTab({
  services,
  setServices,
  notify,
}: {
  services: ServiceRow[]
  setServices: React.Dispatch<React.SetStateAction<ServiceRow[]>>
  notify: (msg: string, error?: boolean) => void
}) {
  const [editing, setEditing] = useState<ServiceRow | null>(null)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)

  const uploadImg = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file || !editing) return
    setUploading(true)
    try {
      const uploaded = await uploadMediaImage(file, 'services')
      setEditing((prev) => (prev ? { ...prev, image_url: uploaded.url } : prev))
      notify('Service image uploaded.')
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Upload failed.', true)
    } finally {
      setUploading(false)
    }
  }

  const saveService = async (e: FormEvent) => {
    e.preventDefault()
    if (!supabase || !editing) return
    setSaving(true)
    const payload: ServiceRow = {
      ...editing,
      detail: editing.detail?.trim() || null,
      image_url: editing.image_url?.trim() || null,
      updated_at: new Date().toISOString(),
    }
    const { error } = await supabase.from('services').upsert(payload, { onConflict: 'id' })
    setSaving(false)
    if (error) {
      notify(error.message, true)
      return
    }
    invalidateLiveContentCache()
    setServices((prev) =>
      prev.map((s) => (s.id === payload.id ? payload : s)).sort((a, b) => a.order_index - b.order_index),
    )
    setEditing(null)
    notify('Service updated.')
  }

  return (
    <section>
      <div className="adm-toolbar">
        <div>
          <h2 className="adm-section-title">Photography Services</h2>
          <p className="adm-section-sub">Edit the 7 brass lamp services shown in Chapter 07.</p>
        </div>
      </div>

      {editing && (
        <form className="adm-card adm-editor" onSubmit={saveService}>
          <div className="adm-editor__head">
            <h3 className="adm-editor__title">Edit Service #{editing.order_index}</h3>
            <button type="button" className="adm-btn adm-btn--ghost adm-btn--sm" onClick={() => setEditing(null)}>
              Cancel
            </button>
          </div>

          <div className="adm-form-grid">
            <label className="adm-field">
              <span className="adm-label">Title</span>
              <input
                type="text"
                className="adm-input"
                value={editing.title}
                onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                required
              />
            </label>

            <label className="adm-field">
              <span className="adm-label">Lamp Order</span>
              <input
                type="number"
                min={1}
                className="adm-input"
                value={editing.order_index}
                onChange={(e) =>
                  setEditing({ ...editing, order_index: Number(e.target.value) || 1 })
                }
              />
            </label>

            <label className="adm-field adm-form-full">
              <span className="adm-label">Short Description</span>
              <input
                type="text"
                className="adm-input"
                value={editing.description}
                onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                required
              />
            </label>

            <label className="adm-field adm-form-full">
              <span className="adm-label">Full Detail Note (shown in Explore Service panel)</span>
              <textarea
                className="adm-textarea"
                value={editing.detail ?? ''}
                onChange={(e) => setEditing({ ...editing, detail: e.target.value })}
              />
            </label>

            <div className="adm-field adm-form-full">
              <span className="adm-label">Optional Image</span>
              <div className="adm-upload-row">
                {editing.image_url && (
                  <img src={editing.image_url} alt="" className="adm-upload-preview" />
                )}
                <label className="adm-btn adm-file-input">
                  <span>{uploading ? 'Uploading…' : 'Upload Image'}</span>
                  <input type="file" accept="image/*" onChange={uploadImg} disabled={uploading} />
                </label>
                <input
                  type="text"
                  className="adm-input"
                  style={{ flex: 1, minWidth: 220 }}
                  value={editing.image_url ?? ''}
                  onChange={(e) => setEditing({ ...editing, image_url: e.target.value })}
                  placeholder="Optional image URL"
                />
              </div>
            </div>

            <label className="adm-check">
              <input
                type="checkbox"
                checked={editing.is_placeholder}
                onChange={(e) => setEditing({ ...editing, is_placeholder: e.target.checked })}
              />
              Mark as placeholder copy
            </label>
          </div>

          <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 18 }}>
            <button type="button" className="adm-btn adm-btn--ghost" onClick={() => setEditing(null)}>
              Cancel
            </button>
            <button type="submit" className="adm-btn adm-btn--primary" disabled={saving || uploading}>
              {saving ? 'Saving…' : 'Save Service'}
            </button>
          </div>
        </form>
      )}

      {services.length === 0 ? (
        <div className="adm-empty">
          <strong>No services in Supabase yet</strong>
          <span>Click "Import Site Defaults" above to populate all 7 brass lamp services.</span>
        </div>
      ) : (
        <div className="adm-row-list">
          {services.map((svc) => (
            <article key={svc.id} className="adm-card adm-row-card">
              <div className="adm-row-card__thumb">
                {svc.image_url ? (
                  <img src={svc.image_url} alt="" />
                ) : (
                  <span style={{ fontSize: 18, fontFamily: 'var(--font-display)' }}>
                    {String(svc.order_index).padStart(2, '0')}
                  </span>
                )}
              </div>
              <div>
                <h3 className="adm-row-card__title">{svc.title}</h3>
                <p className="adm-row-card__desc">{svc.description}</p>
                <div className="adm-row-card__meta">
                  <span>Lamp {svc.order_index}</span>
                  <span>{svc.detail ? 'Custom detail added' : 'Using default detail note'}</span>
                </div>
              </div>
              <div className="adm-row-card__actions">
                <button type="button" className="adm-btn adm-btn--sm" onClick={() => setEditing(svc)}>
                  Edit
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  )
}

/* ==========================================================================
   Tab 5: Site Settings
   ========================================================================== */

function SettingsTab({
  settings,
  setSettings,
  notify,
}: {
  settings: SiteSettingsRow
  setSettings: React.Dispatch<React.SetStateAction<SiteSettingsRow>>
  notify: (msg: string, error?: boolean) => void
}) {
  const [saving, setSaving] = useState(false)
  const [uploadingField, setUploadingField] = useState<'hero_image_url' | 'floral_bg_url' | null>(null)

  const waActive = isWhatsAppConfigured(settings.whatsapp_number)

  const uploadBg = async (
    field: 'hero_image_url' | 'floral_bg_url',
    e: ChangeEvent<HTMLInputElement>,
  ) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setUploadingField(field)
    try {
      const uploaded = await uploadMediaImage(file, 'site')
      setSettings((prev) => ({ ...prev, [field]: uploaded.url }))
      notify('Background image uploaded. Click Save Settings to apply.')
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Upload failed.', true)
    } finally {
      setUploadingField(null)
    }
  }

  const saveSettings = async (e: FormEvent) => {
    e.preventDefault()
    if (!supabase) return
    setSaving(true)
    const payload: SiteSettingsRow = {
      ...settings,
      id: 1,
      updated_at: new Date().toISOString(),
    }
    const { error } = await supabase.from('site_settings').upsert(payload, { onConflict: 'id' })
    setSaving(false)
    if (error) {
      notify(error.message, true)
      return
    }
    invalidateLiveContentCache()
    notify('Site settings saved.')
  }

  return (
    <section>
      <div className="adm-toolbar">
        <div>
          <h2 className="adm-section-title">Site Settings</h2>
          <p className="adm-section-sub">
            Update your live WhatsApp booking number, studio location, and chapter backgrounds.
          </p>
        </div>
      </div>

      <form className="adm-card" onSubmit={saveSettings}>
        <div className="adm-form-grid">
          <label className="adm-field">
            <span className="adm-label">Brand Name</span>
            <input
              type="text"
              className="adm-input"
              value={settings.brand_name}
              onChange={(e) => setSettings({ ...settings, brand_name: e.target.value })}
            />
          </label>

          <label className="adm-field">
            <span className="adm-label">WhatsApp Number (Country code + digits)</span>
            <input
              type="text"
              className="adm-input"
              value={settings.whatsapp_number}
              onChange={(e) => setSettings({ ...settings, whatsapp_number: e.target.value })}
              placeholder="e.g. 919876543210"
            />
            <span className={`adm-wa-state ${waActive ? 'is-live' : 'is-pending'}`}>
              {waActive
                ? '● Live — floating WhatsApp button & Enquiry CTA are active'
                : '● Pending — add a real 10–15 digit number to activate WhatsApp links'}
            </span>
          </label>

          <label className="adm-field">
            <span className="adm-label">Location</span>
            <input
              type="text"
              className="adm-input"
              value={settings.location}
              onChange={(e) => setSettings({ ...settings, location: e.target.value })}
            />
          </label>

          <label className="adm-field">
            <span className="adm-label">Coverage Area</span>
            <input
              type="text"
              className="adm-input"
              value={settings.coverage}
              onChange={(e) => setSettings({ ...settings, coverage: e.target.value })}
            />
          </label>

          <label className="adm-field adm-form-full">
            <span className="adm-label">Brand Tagline</span>
            <input
              type="text"
              className="adm-input"
              value={settings.brand_tagline}
              onChange={(e) => setSettings({ ...settings, brand_tagline: e.target.value })}
            />
          </label>

          <div className="adm-field adm-form-full">
            <span className="adm-label">Ch. 3 Blurred Floral Background</span>
            <div className="adm-upload-row">
              {settings.floral_bg_url && (
                <img src={settings.floral_bg_url} alt="" className="adm-upload-preview" />
              )}
              <label className="adm-btn adm-file-input">
                <span>{uploadingField === 'floral_bg_url' ? 'Uploading…' : 'Upload Image'}</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => uploadBg('floral_bg_url', e)}
                  disabled={uploadingField !== null}
                />
              </label>
              <input
                type="text"
                className="adm-input"
                style={{ flex: 1, minWidth: 220 }}
                value={settings.floral_bg_url}
                onChange={(e) => setSettings({ ...settings, floral_bg_url: e.target.value })}
              />
            </div>
          </div>

          <div className="adm-field adm-form-full">
            <span className="adm-label">Opening Courtyard Image (URL saved for reference)</span>
            <div className="adm-upload-row">
              {settings.hero_image_url && (
                <img src={settings.hero_image_url} alt="" className="adm-upload-preview" />
              )}
              <label className="adm-btn adm-file-input">
                <span>{uploadingField === 'hero_image_url' ? 'Uploading…' : 'Upload Image'}</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => uploadBg('hero_image_url', e)}
                  disabled={uploadingField !== null}
                />
              </label>
              <input
                type="text"
                className="adm-input"
                style={{ flex: 1, minWidth: 220 }}
                value={settings.hero_image_url}
                onChange={(e) => setSettings({ ...settings, hero_image_url: e.target.value })}
              />
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 22 }}>
          <button
            type="submit"
            className="adm-btn adm-btn--primary"
            disabled={saving || uploadingField !== null}
          >
            {saving ? 'Saving…' : 'Save Settings'}
          </button>
        </div>
      </form>
    </section>
  )
}
