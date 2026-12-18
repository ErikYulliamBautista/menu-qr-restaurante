import { useCallback, useEffect, useRef, useState } from 'react'
import {
  backToMenuSteps,
  formatRoute,
  parseNavState,
  parseRoute,
  routeUrl,
  stateAfterNavigation,
  type Route,
} from '../utils/routes'

interface NavigateOptions {
  replace?: boolean
}

export function useRoute(onLeave: (from: Route) => void) {
  const [route, setRoute] = useState<Route>(() => parseRoute(window.location.hash))
  const routeRef = useRef(route)

  // The app restores scroll positions itself
  useEffect(() => {
    window.history.scrollRestoration = 'manual'
  }, [])

  const change = useCallback(
    (next: Route) => {
      onLeave(routeRef.current)
      routeRef.current = next
      setRoute(next)
    },
    [onLeave],
  )

  const navigate = useCallback(
    (next: Route, options: NavigateOptions = {}) => {
      const replace = options.replace === true
      if (!replace && formatRoute(next) === formatRoute(routeRef.current)) return
      const state = stateAfterNavigation(
        parseNavState(window.history.state),
        routeRef.current,
        next,
        replace,
      )
      const url = routeUrl(window.location, next)
      if (replace) {
        window.history.replaceState(state, '', url)
      } else {
        window.history.pushState(state, '', url)
      }
      change(next)
    },
    [change],
  )

  const goToMenu = useCallback(() => {
    const steps = backToMenuSteps(parseNavState(window.history.state), routeRef.current)
    if (steps === 0) return
    if (steps === null) {
      navigate({ name: 'menu' }, { replace: true })
    } else {
      window.history.go(steps)
    }
  }, [navigate])

  // Back and Forward buttons, and edits of the hash in the address bar
  useEffect(() => {
    function handlePopState() {
      change(parseRoute(window.location.hash))
    }
    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [change])

  return { route, navigate, goToMenu }
}
