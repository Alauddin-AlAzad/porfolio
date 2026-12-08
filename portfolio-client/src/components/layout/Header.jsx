import { Link } from 'react-router-dom'
import { cn } from '../../lib/cn'
import { useTheme } from '../../hooks/useTheme'
import { useSound } from '../../hooks/useSound'
import { MoonIcon, SunIcon, SoundOffIcon, SoundOnIcon } from '../ui/icons'
import Container from './Container'
import avatar from '../../assets/images/avatar.svg'

const iconButton =
  'inline-flex items-center justify-center rounded-lg text-text-muted transition-colors hover:text-text-strong focus-visible:outline-2 focus-visible:outline-border-strong dark:text-text-subtle'

export default function Header({ className }) {
  const { theme, toggleTheme } = useTheme()
  const { soundEnabled, toggleSound } = useSound()

  return (
    <header
      className={cn(
        'sticky top-0 z-50 h-[73px] w-full border-b border-transparent px-4 py-4 backdrop-blur-[8px]',
        '[border-image:linear-gradient(to_right,transparent,var(--color-border-default),var(--color-border-default),transparent)_1]',
        'dark:[border-image:linear-gradient(to_right,transparent,var(--color-banner-radial-dark),var(--color-banner-radial-dark),transparent)_1]',
        'bg-linear-to-b from-bg-page from-0% via-bg-page via-50% to-bg-page/0',
        className,
      )}
    >
      <Container className="flex h-10 items-center justify-between px-2">
        <Link
          to="/"
          aria-label="Home"
          className="block h-10 w-[34px]"
        >
          <img src={avatar} alt="Home" className="h-10 w-[34px]" />
        </Link>

        <nav className="flex h-[34.4px] items-center">
          <Link
            to="/blogs"
            className="h-6 px-2 font-body text-body-lg font-normal text-text-muted transition-colors hover:text-text-strong dark:text-text-subtle"
          >
            Blogs
          </Link>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className={cn(iconButton, 'size-8 rounded-lg p-2')}
          >
            {theme === 'dark' ? <MoonIcon className="size-4" /> : <SunIcon className="size-4" />}
          </button>
          <button
            type="button"
            onClick={toggleSound}
            aria-label="Toggle sound"
            className={cn(iconButton, 'h-[34.4px] rounded-lg px-[14.4px] py-[7.2px]')}
          >
            {soundEnabled ? <SoundOnIcon className="size-5" /> : <SoundOffIcon className="size-5" />}
          </button>
        </nav>
      </Container>
    </header>
  )
}
