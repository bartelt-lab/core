import { useCallback, useEffect, useRef, useState } from 'react'

// How long the pointer rests on a paper before its window opens, so that a
// pointer passing over the list opens nothing.
const REST_MS = 350
// How far the pointer may move beside the window before it counts as gone.
const DRIFT = 160
const far = (from, event, distance) => Math.hypot(event.clientX - from[0], event.clientY - from[1]) > distance

// Which paper is open on /core-tab, and how it got there. A mouse that rests on
// a paper opens it, and leaving the window closes it again; a click opens it to
// stay. Touch and keyboard only click.
const usePaperWindow = () => {
  const [open, setOpen] = useState(null) // { id, clicked }
  const timer = useRef(null)
  const waiting = useRef(null)
  const pointer = useRef([0, 0])
  const muted = useRef(false) // just closed: the paper below opens only once the mouse moves
  const inside = useRef(false)
  const stays = useRef(false)

  const forget = useCallback(() => {
    clearTimeout(timer.current)
    waiting.current = null
  }, [])
  useEffect(() => forget, [forget])

  const show = useCallback((id, clicked) => {
    forget()
    inside.current = false
    stays.current = clicked
    setOpen({ id, clicked })
  }, [forget])

  const close = useCallback((event) => {
    forget()
    if (event?.clientX !== undefined) pointer.current = [event.clientX, event.clientY]
    muted.current = true
    setOpen(null)
  }, [forget])

  const rest = (id, event) => {
    // The preview fits one screen from this width on; below, only a click opens.
    if (event.pointerType !== 'mouse' || window.innerWidth < 1024) return
    if (muted.current && !far(pointer.current, event, 6)) return
    muted.current = false
    pointer.current = [event.clientX, event.clientY]
    if (waiting.current === id) return
    forget()
    waiting.current = id
    timer.current = setTimeout(() => show(id, false), REST_MS)
  }

  return {
    open,
    close,
    row: (id) => ({
      onClick: () => show(id, true),
      onPointerMove: (event) => rest(id, event),
      onPointerLeave: forget,
    }),
    panel: {
      onPointerEnter: (event) => {
        inside.current = true
        pointer.current = [event.clientX, event.clientY]
      },
      onPointerMove: (event) => { pointer.current = [event.clientX, event.clientY] },
      onPointerLeave: (event) => {
        if (!inside.current || stays.current || event.pointerType !== 'mouse') return
        // A window that shrinks under a resting pointer, as when its animation
        // has loaded, is not left: only a pointer that moved closes it.
        if (far(pointer.current, event, 1)) close(event)
        else inside.current = false
      },
      onClick: () => { stays.current = true },
    },
    veil: {
      onClick: close,
      onPointerMove: (event) => { if (!inside.current && !stays.current && far(pointer.current, event, DRIFT)) close(event) },
    },
  }
}

export default usePaperWindow
