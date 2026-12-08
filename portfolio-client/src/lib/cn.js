import { clsx } from 'clsx'
import { extendTailwindMerge } from 'tailwind-merge'

// Teach tailwind-merge the custom text sizes from index.css (@theme --text-*). Without this it
// reads `text-label` as a colour and drops it when a colour like `text-text-heading` follows.
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      text: ['display', 'hero-title', 'fun-side', 'heading', 'section', 'eyebrow', 'card', 'body-lg', 'body', 'label', 'tag', 'caption'],
    },
  },
})

/** Merge class names, resolving Tailwind conflicts (last one wins). */
export function cn(...inputs) {
  return twMerge(clsx(inputs))
}
