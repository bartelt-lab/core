import { useCallback, useEffect, useRef, useState } from 'react'
import { useReducedMotion } from 'framer-motion'

// Height the floating navbar covers at the top of the window.
const NAVBAR = 80

// Playback of a paper visual. `progress` runs from 0 to 1 over `duration`
// milliseconds. It starts when most of the stage is on screen (or most of a
// window that is shorter), holds when less than half of it is left, and begins again if
// the visitor leaves before the end. Under reduced motion it is 1 from the start
// and nothing moves.
//   ref      put it on the stage (VisualFrame does)
//   done     the story has ended, the control has the floor
//   finish   jump to the end; call it when the visitor uses the control
const useStory = (duration) => {
  const still = Boolean(useReducedMotion())
  const ref = useRef(null)
  const [time, setTime] = useState(0)
  const [visible, setVisible] = useState(false)
  const [paused, setPaused] = useState(false)
  const done = still || time >= duration
  const running = visible && !paused && !done

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        const room = entry.rootBounds?.height ?? window.innerHeight - NAVBAR
        const share = entry.intersectionRect.height / Math.min(entry.boundingClientRect.height, room)
        if (share >= 0.85) setVisible(true)
        else if (share < 0.5) setVisible(false)
        if (share === 0) setTime((current) => (current < duration ? 0 : current))
      },
      { rootMargin: `-${NAVBAR}px 0px 0px 0px`, threshold: Array.from({ length: 101 }, (_, step) => step / 100) },
    )
    observer.observe(ref.current)
    return () => observer.disconnect()
  }, [duration])

  useEffect(() => {
    if (!running) return undefined
    let last = performance.now()
    let frame = requestAnimationFrame(function tick(now) {
      // A background tab delivers no frames; cap the step so it does not jump.
      const step = Math.min(Math.max(now - last, 0), 64)
      last = now
      setTime((current) => Math.min(duration, current + step))
      frame = requestAnimationFrame(tick)
    })
    return () => cancelAnimationFrame(frame)
  }, [running, duration])

  const finish = useCallback(() => setTime(duration), [duration])
  const replay = useCallback(() => {
    setTime(0)
    setPaused(false)
  }, [])
  const toggle = useCallback(() => setPaused((current) => !current), [])

  return { ref, progress: still ? 1 : time / duration, done, paused, still, finish, replay, toggle }
}

export default useStory
