import { cn } from '@/lib/utils'

const plateSize = { 24: 'size-6', 48: 'size-12', 96: 'size-24' } as const

/**
 * The BI plate, from the official files: ink plate on light, paper plate on dark.
 * The art is drawn on a 48px grid, so use 24, 48 or 96 to keep its pixels whole.
 */
export function Plate({ size = 24, className }: { size?: keyof typeof plateSize; className?: string }) {
  return (
    <span className={cn('inline-block shrink-0', plateSize[size], className)} aria-hidden="true">
      <img src="/brand/bi-plate-ink.svg" alt="" width={size} height={size} className="block size-full dark:hidden" />
      <img src="/brand/bi-plate-paper.svg" alt="" width={size} height={size} className="hidden size-full dark:block" />
    </span>
  )
}

/** The wordmark: name plus the maker's pixel. Live type so it follows the theme. */
export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={cn('inline-flex items-baseline font-medium tracking-tight', className)}>
      Blade Instruments
      <span className="maker-pixel" aria-hidden="true" />
    </span>
  )
}
