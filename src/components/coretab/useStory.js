import { useCallback, useEffect, useRef, useState } from 'react'
import { useReducedMotion } from 'framer-motion'

// Playback of a paper visual. `progress` runs from 0 to 1 over `duration`
// milliseconds, starts when the stage is mostly on screen and holds while it is
// off screen. Under reduced motion it is 1 from the start and nothing moves.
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
    // Most of the stage, or most of the window where the window is shorter.
    const observer = new IntersectionObserver(
      ([entry]) => setVisible(entry.intersectionRect.height >= 0.6 * Math.min(entry.boundingClientRect.height, window.innerHeight)),
      { threshold: Array.from({ length: 21 }, (_, step) => step / 20) },
    )
    observer.observe(ref.current)
    return () => observer.disconnect()
  }, [])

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
