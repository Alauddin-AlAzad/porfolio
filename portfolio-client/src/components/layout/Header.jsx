import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import PrefetchLink from './PrefetchLink'
import MusicMenu from './MusicMenu'
import { cn } from '../../lib/cn'
import { useTheme } from '../../hooks/useTheme'
import { useSound } from '../../hooks/useSound'
import { MoonIcon, SunIcon, SoundOffIcon, SoundOnIcon } from '../ui/icons'
import avatar from '../../assets/images/avatar.svg'

const iconButton =
  'inline-flex size-8 items-center justify-center rounded-lg border-none bg-transparent text-text-muted transition-[background-color,color,transform] duration-150 hover:bg-bg-muted/60 hover:text-text-strong focus-visible:bg-bg-muted/80 focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-text-strong active:scale-95 dark:text-text-subtle dark:hover:bg-banner-radial-dark/50 dark:focus-visible:bg-banner-radial-dark/65 dark:focus-visible:outline-text-on-inverse'

export default function Header({ className }) {
  const { theme, toggleTheme } = useTheme()
  const { soundEnabled, toggleSound } = useSound()
  const { pathname } = useLocation()
  const [scrolledPastHero, setScrolledPastHero] = useState(false)

  useEffect(() => {
    const onScroll = () => {
      setScrolledPastHero(window.scrollY > 220)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const showAvatar = pathname !== '/' || scrolledPastHero

  return (
    <header
      className={cn(
        'fixed inset-x-0 top-0 z-30 flex h-[73px] w-full justify-center border-b border-transparent p-4 backdrop-blur-sm',
        '[border-image:linear-gradient(to_right,transparent,var(--color-border-default),var(--color-border-default),transparent)_1]',
        'dark:[border-image:linear-gradient(to_right,transparent,var(--color-banner-radial-dark),var(--color-banner-radial-dark),transparent)_1]',
        'bg-linear-to-b from-bg-page/90 via-bg-page/80 to-transparent',
        className,
      )}
    >
      <div className="flex h-10 w-full max-w-5xl items-center justify-between px-2">
        <Link
          to="/"
          aria-label="Home"
          tabIndex={showAvatar ? 0 : -1}
          aria-hidden={!showAvatar}
          className={cn(
            'block h-10 w-[34px] transition-[transform,opacity] duration-300 ease-in-out',
            showAvatar ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-2 opacity-0',
          )}
        >
          <img src={avatar} alt="Home" className="h-10 w-[34px]" />
        </Link>

        <nav className="flex items-center gap-1.5">
          <PrefetchLink
            to="/blogs"
            className="mr-1 rounded-md p-2 font-body text-body-lg font-normal text-text-muted transition-colors hover:bg-bg-muted/60 hover:text-text-strong dark:text-text-subtle dark:hover:bg-banner-radial-dark/50"
          >
            Blogs
          </PrefetchLink>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className={cn(iconButton, 'p-2')}
          >
            {theme === 'dark' ? <MoonIcon className="size-4" /> : <SunIcon className="size-4" />}
          </button>
          <MusicMenu buttonClassName={iconButton} />
          <button
            type="button"
            onClick={toggleSound}
            aria-label={soundEnabled ? 'Turn music off' : 'Turn music on'}
            aria-pressed={soundEnabled}
            className={cn(iconButton, 'p-1.5')}
          >
            {soundEnabled ? <SoundOnIcon className="size-5" /> : <SoundOffIcon className="size-5" />}
          </button>
        </nav>
      </div>
    </header>
  )
}
