import { useCallback, useEffect, useId, useRef, useState, useSyncExternalStore } from 'react'
import { useReducedMotion } from 'framer-motion'

// Height the floating navbar covers at the top of the window.
const NAVBAR = 80
export const SPEEDS = [0.5, 1, 1.5, 2, 3]

// What the visuals on a page share: the speed the visitor chose, and whose turn
// it is. Only one plays at a time; the others on screen wait in line.
let state = { speed: 1, playing: null }
const line = []
const listeners = new Set()
const update = (change) => {
  state = { ...state, ...change }
  listeners.forEach((listener) => listener())
}
const subscribe = (listener) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}
const setSpeed = (speed) => update({ speed })
const join = (id) => {
  if (!line.includes(id)) line.push(id)
  if (!state.playing) update({ playing: id })
}
const leave = (id) => {
  if (line.includes(id)) line.splice(line.indexOf(id), 1)
  if (state.playing === id) update({ playing: line[0] ?? null })
}

// Playback of a paper visual. `progress` runs from 0 to 1 over `duration`
// milliseconds at normal speed. It starts when most of the stage is on screen
// (or most of a window that is shorter), holds when less than half of it is
// left, and begins again if the visitor leaves before the end. Under reduced
// motion it is 1 from the start and nothing moves. In a window or on a page that
// was opened for it (`data-opened`), less of the stage is enough, since on a phone the paper's title comes
// first, and scrolling away only holds it.
//   ref      put it on the stage
//   running  it is moving right now
//   done     the story has ended, the control has the floor
//   finish   jump to the end; call it when the visitor uses the control
const useStory = (duration) => {
  const still = Boolean(useReducedMotion())
  const id = useId()
  const ref = useRef(null)
  const { speed, playing } = useSyncExternalStore(subscribe, () => state)
  const [time, setTime] = useState(0)
  const [visible, setVisible] = useState(false)
  const [paused, setPaused] = useState(false)
  const done = still || time >= duration
  const running = visible && !paused && !done && playing === id

  useEffect(() => {
    const opened = Boolean(ref.current.closest('[role="dialog"], [data-opened]'))
    const enough = opened ? 0.4 : 0.85
    const observer = new IntersectionObserver(
      ([entry]) => {
        const room = entry.rootBounds?.height ?? window.innerHeight - NAVBAR
        const share = entry.intersectionRect.height / Math.min(entry.boundingClientRect.height, room)
        if (share >= enough) setVisible(true)
        else if (share < enough / 1.7) setVisible(false)
        if (share === 0 && !opened) setTime((current) => (current < duration ? 0 : current))
      },
      { rootMargin: `-${NAVBAR}px 0px 0px 0px`, threshold: Array.from({ length: 21 }, (_, step) => step / 20) },
    )
    observer.observe(ref.current)
    return () => observer.disconnect()
  }, [duration])

  // A paused visual keeps its turn, so that nothing else starts beside it.
  const wants = visible && !done
  useEffect(() => {
    if (!wants) return undefined
    join(id)
    return () => leave(id)
  }, [wants, id])

  useEffect(() => {
    if (!running) return undefined
    let last = performance.now()
    let frame = requestAnimationFrame(function tick(now) {
      // A background tab delivers no frames; cap the step so it does not jump.
      const step = Math.min(Math.max(now - last, 0), 64) * speed
      last = now
      setTime((current) => Math.min(duration, current + step))
      frame = requestAnimationFrame(tick)
    })
    return () => cancelAnimationFrame(frame)
  }, [running, duration, speed])

  const finish = useCallback(() => setTime(duration), [duration])
  const play = useCallback(() => {
    setTime((current) => (current >= duration ? 0 : current))
    setPaused(false)
    setVisible(true)
    update({ playing: id })
  }, [duration, id])
  const pause = useCallback(() => setPaused(true), [])

  return { ref, progress: still ? 1 : time / duration, running, done, still, speed, setSpeed, finish, play, pause }
}

export default useStory
