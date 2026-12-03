import { useEffect, useState } from 'react'
import { today } from './dates'

/**
 * Today's local date, kept fresh: re-read every minute and whenever the tab regains focus,
 * so a page left open across midnight switches to the new day.
 */
export function useToday(): string {
  const [date, setDate] = useState(today)

  useEffect(() => {
    const refresh = () => setDate(today())
    const timer = setInterval(refresh, 60_000)
    document.addEventListener('visibilitychange', refresh)
    window.addEventListener('focus', refresh)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', refresh)
      window.removeEventListener('focus', refresh)
    }
  }, [])

  return date
}
