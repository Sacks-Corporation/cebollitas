import { FileText, Mail } from 'lucide-react'

function GithubIcon({ size = 14 }: { size?: number }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.92.58.11.79-.25.79-.56 0-.28-.01-1.02-.02-2-3.2.69-3.88-1.54-3.88-1.54-.52-1.33-1.28-1.68-1.28-1.68-1.05-.72.08-.71.08-.71 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.71 1.26 3.37.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11.05 11.05 0 0 1 5.79 0c2.21-1.49 3.18-1.18 3.18-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.84 1.19 3.1 0 4.42-2.69 5.39-5.25 5.68.41.35.78 1.05.78 2.11 0 1.53-.01 2.76-.01 3.13 0 .31.21.68.8.56C20.21 21.39 23.5 17.08 23.5 12 23.5 5.65 18.35.5 12 .5Z" />
    </svg>
  )
}

export type FooterVariant = 'default' | 'minimal'

export type FooterProps = {
  variant: FooterVariant
  companyName: string
  rightsText: string
  year: number
  version?: string
  contactEmail?: string
  contactLabel?: string
  githubUrl?: string
  githubLabel?: string
  contractUrl?: string
  contractLabel?: string
}

export function Footer({
  variant,
  companyName,
  rightsText,
  year,
  version,
  contactEmail,
  contactLabel,
  githubUrl,
  githubLabel,
  contractUrl,
  contractLabel,
}: FooterProps) {
  const copyright = `© ${year} ${companyName} · ${rightsText}`

  if (variant === 'minimal') {
    return <footer className="px-4 pb-6 text-center text-[13px] text-ink-muted">{copyright}</footer>
  }

  const linkClass =
    'flex items-center gap-1.5 rounded-full px-3 py-1.5 text-ink-secondary transition-colors hover:bg-app-surface-muted hover:text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary-400 dark:text-gray-300 dark:hover:bg-white/10 dark:hover:text-white'

  return (
    <footer className="px-4 pb-6">
      <div className="mx-auto flex max-w-[1152px] flex-wrap items-center justify-between gap-3 rounded-[22px] border border-app-border bg-white/60 px-5 py-3.5 text-[13px] text-ink-label dark:border-white/10 dark:bg-white/5 dark:text-gray-300">
        <p>
          <span>{copyright}</span>
          {version ? <span className="ml-1.5 opacity-70">v{version}</span> : null}
        </p>
        {(contactEmail || githubUrl || contractUrl) && (
          <div className="flex flex-wrap items-center gap-1">
            {contactEmail ? (
              <a href={`mailto:${contactEmail}`} className={linkClass}>
                <Mail size={14} aria-hidden="true" />
                <span>{contactLabel ?? contactEmail}</span>
              </a>
            ) : null}
            {githubUrl ? (
              <a href={githubUrl} target="_blank" rel="noopener noreferrer" className={linkClass}>
                <GithubIcon size={14} />
                <span>{githubLabel ?? 'GitHub'}</span>
              </a>
            ) : null}
            {contractUrl ? (
              <a href={contractUrl} target="_blank" rel="noopener noreferrer" className={linkClass}>
                <FileText size={14} aria-hidden="true" />
                <span>{contractLabel ?? 'Contract'}</span>
              </a>
            ) : null}
          </div>
        )}
      </div>
    </footer>
  )
}
