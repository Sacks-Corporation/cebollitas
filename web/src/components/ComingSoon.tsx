import { Construction } from 'lucide-react'

import { es } from '../i18n/es'

export function ComingSoon({ title }: { title: string }) {
  return (
    <section className="flex flex-col items-center justify-center gap-3 rounded-lg bg-primary-400/10 p-10 text-center">
      <Construction size={40} className="text-primary-500" />
      <h2 className="text-xl font-semibold">{title}</h2>
      <p className="max-w-md text-sm text-ink-secondary">{es.comingSoonMessage}</p>
      <span className="rounded-full bg-primary-400/20 px-3 py-1 text-xs font-medium text-primary-500">
        {es.comingSoonTitle}
      </span>
    </section>
  )
}
