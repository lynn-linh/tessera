import { useEffect, useRef } from 'react'

/** The site's cursor on mouse and trackpad devices: a soft orange dot, the same one Mosaic uses.
 *  The dot sits exactly at the pointer (no lag) and a thin orange line traces where it has just been,
 *  fading within about half a second. The normal arrow is hidden by `.has-dot-cursor` in index.css;
 *  text fields keep their text cursor. Touch screens get none of this; reduced motion drops the trail.
 *  Copied from the Mosaic app (merq-proxy-app) so the two feel like one family. */
const TRAIL_MS = 450

export function CursorDot() {
  const dot = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)')
    if (!fine.matches || !dot.current || !canvas.current) return
    const d = dot.current, cv = canvas.current
    const ctx = cv.getContext('2d')
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const root = document.documentElement
    root.classList.add('has-dot-cursor')

    const pts: { x: number; y: number; t: number }[] = []
    let raf = 0
    const size = () => {
      const r = window.devicePixelRatio || 1
      cv.width = innerWidth * r; cv.height = innerHeight * r
      ctx?.setTransform(r, 0, 0, r, 0, 0)
    }
    size()

    const draw = () => {
      if (!ctx) return
      const now = performance.now()
      while (pts.length && now - pts[0].t > TRAIL_MS) pts.shift()
      ctx.clearRect(0, 0, innerWidth, innerHeight)
      ctx.lineWidth = 2; ctx.lineCap = 'round'
      for (let i = 1; i < pts.length; i++) {
        const a = 1 - (now - pts[i].t) / TRAIL_MS
        ctx.strokeStyle = `rgba(201, 123, 90, ${a.toFixed(3)})`
        ctx.beginPath(); ctx.moveTo(pts[i - 1].x, pts[i - 1].y); ctx.lineTo(pts[i].x, pts[i].y); ctx.stroke()
      }
      raf = pts.length > 1 ? requestAnimationFrame(draw) : 0
    }

    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      d.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0) translate(-50%, -50%)`
      d.style.opacity = '1'
      if (still) return
      pts.push({ x: e.clientX, y: e.clientY, t: performance.now() })
      if (!raf) raf = requestAnimationFrame(draw)
    }
    const hide = () => { d.style.opacity = '0'; pts.length = 0; ctx?.clearRect(0, 0, innerWidth, innerHeight) }

    window.addEventListener('pointermove', move, { passive: true })
    window.addEventListener('resize', size)
    root.addEventListener('pointerleave', hide)
    window.addEventListener('blur', hide)
    return () => {
      cancelAnimationFrame(raf)
      root.classList.remove('has-dot-cursor')
      window.removeEventListener('pointermove', move)
      window.removeEventListener('resize', size)
      root.removeEventListener('pointerleave', hide)
      window.removeEventListener('blur', hide)
    }
  }, [])

  return (
    <>
      <canvas ref={canvas} aria-hidden="true" className="pointer-events-none fixed inset-0 z-[2999] h-full w-full" />
      <div ref={dot} aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 z-[3000] h-3 w-3 rounded-full opacity-0 transition-opacity duration-200"
        style={{ background: 'rgb(201, 123, 90)', boxShadow: '0 0 0 5px rgba(201, 123, 90, 0.3)' }} />
    </>
  )
}
