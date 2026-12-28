import { useCallback, useEffect, useRef, useState } from 'react'

// How long the mouse rests on a paper before its animation opens. The Watch
// button fills up meanwhile, so nobody is surprised and moving away stops it.
export const REST_MS = 3000

// Opens a paper once the mouse has rested on it. Only a mouse that is moved
// starts the wait: not a page scrolled under a still one, and not the window
// just closed above it. `resting` is the paper that is waited on.
const useRestToOpen = (openPaper) => {
  const [resting, setResting] = useState(null)
  const timer = useRef(null)
  const still = useRef(null) // where the mouse was when a window closed

  const stop = useCallback(() => {
    clearTimeout(timer.current)
    timer.current = null
    setResting(null)
  }, [])
  useEffect(() => () => clearTimeout(timer.current), [])

  const move = (id, event) => {
    if (event.pointerType !== 'mouse' || timer.current) return
    const at = [event.clientX, event.clientY]
    if (still.current === 'next') still.current = at
    if (still.current && Math.hypot(at[0] - still.current[0], at[1] - still.current[1]) < 8) return
    still.current = null
    setResting(id)
    timer.current = setTimeout(() => {
      stop()
      openPaper(id)
    }, REST_MS)
  }

  return {
    resting,
    stop,
    closed: () => { still.current = 'next' },
    row: (id) => ({ onPointerMove: (event) => move(id, event), onPointerLeave: stop }),
  }
}

export default useRestToOpen
