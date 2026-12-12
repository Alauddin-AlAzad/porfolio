import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { SITE_DESCRIPTION, SITE_NAME, SITE_ROLE, SITE_URL } from '../config/site'

const DEFAULT_TITLE = `${SITE_NAME} | ${SITE_ROLE}`

function setMeta(selector, attribute, value) {
  const el = document.head.querySelector(selector)
  if (el) el.setAttribute(attribute, value)
}

/**
 * Keeps the tab title, description, canonical link and link-preview tags in step with the page.
 * index.html carries the same tags for the home page, so crawlers that don't run JavaScript still get them.
 */
export function usePageMeta({ title, description, noindex = false } = {}) {
  const { pathname } = useLocation()

  useEffect(() => {
    const fullTitle = title ? `${title} | ${SITE_NAME}` : DEFAULT_TITLE
    const text = description || SITE_DESCRIPTION
    const url = `${SITE_URL}${pathname === '/' ? '/' : pathname.replace(/\/$/, '')}`

    document.title = fullTitle
    setMeta('meta[name="description"]', 'content', text)
    setMeta('link[rel="canonical"]', 'href', url)
    setMeta('meta[property="og:title"]', 'content', fullTitle)
    setMeta('meta[property="og:description"]', 'content', text)
    setMeta('meta[property="og:url"]', 'content', url)
    setMeta('meta[name="twitter:title"]', 'content', fullTitle)
    setMeta('meta[name="twitter:description"]', 'content', text)

    let robots = document.head.querySelector('meta[name="robots"]')
    if (noindex) {
      if (!robots) {
        robots = document.createElement('meta')
        robots.setAttribute('name', 'robots')
        document.head.appendChild(robots)
      }
      robots.setAttribute('content', 'noindex, nofollow')
    } else if (robots) {
      robots.remove()
    }
  }, [title, description, noindex, pathname])
}
