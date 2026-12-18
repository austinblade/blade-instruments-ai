import { useState, type ReactNode } from 'react'
import { cn } from '@/lib/utils'

export function useCopy() {
  const [copied, setCopied] = useState<string | null>(null)
  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(text)
      setTimeout(() => setCopied((c) => (c === text ? null : c)), 1200)
    } catch {
      setCopied(null)
    }
  }
  return { copied, copy }
}

export function Command({ children, className }: { children: string; className?: string }) {
  const { copied, copy } = useCopy()
  return (
    <div className={cn('flex items-center gap-4 bg-paper-well px-4 py-3 font-mono text-code', className)}>
      <span className="text-graphite select-none">$</span>
      <code className="min-w-0 flex-1 overflow-x-auto whitespace-nowrap">{children}</code>
      <button
        type="button"
        onClick={() => copy(children)}
        className="shrink-0 font-pixel text-pixel-label text-graphite hover:text-ink"
      >
        {copied ? 'COPIED' : 'COPY'}
      </button>
    </div>
  )
}

export function PixelLabel({ children, className }: { children: ReactNode; className?: string }) {
  return <span className={cn('font-pixel text-pixel-label text-graphite', className)}>{children}</span>
}
