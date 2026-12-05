// Reading window.localStorage can throw in some browsers (blocked cookies)
export function browserStorage(): Storage | null {
  try {
    return window.localStorage
  } catch {
    return null
  }
}
