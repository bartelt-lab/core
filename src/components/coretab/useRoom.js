import { useSyncExternalStore } from 'react'

// Height a preview may take to be seen whole: the window without the floating
// navbar and a little air. Previews size their pictures by it on wide screens.
const subscribe = (listener) => {
  window.addEventListener('resize', listener)
  return () => window.removeEventListener('resize', listener)
}
const useRoom = () => useSyncExternalStore(subscribe, () => window.innerHeight) - 100

export default useRoom
