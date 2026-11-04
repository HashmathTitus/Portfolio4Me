import { useEffect, useRef } from 'react'
import { motion, useMotionValue } from 'framer-motion'
import './CustomCursor.css'

export default function CustomCursor() {
  const element = useRef(null)
  const x = useMotionValue(-100)
  const y = useMotionValue(-100)
  useEffect(() => {
    const query = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)')
    let frame = 0
    let point
    const hide = () => { if (element.current) element.current.style.opacity = '0' }
    const move = (event) => {
      if (!query.matches) return hide()
      point = event
      if (!frame) frame = requestAnimationFrame(() => {
        x.set(point.clientX - 12)
        y.set(point.clientY - 12)
        if (element.current) element.current.style.opacity = '0.45'
        frame = 0
      })
    }
    window.addEventListener('pointermove', move, { passive: true })
    document.documentElement.addEventListener('pointerleave', hide)
    window.addEventListener('blur', hide)
    query.addEventListener('change', hide)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('pointermove', move)
      document.documentElement.removeEventListener('pointerleave', hide)
      window.removeEventListener('blur', hide)
      query.removeEventListener('change', hide)
    }
  }, [x, y])
  return <motion.div ref={element} aria-hidden="true" className="custom-cursor" style={{ x, y, opacity: 0 }} />
}
