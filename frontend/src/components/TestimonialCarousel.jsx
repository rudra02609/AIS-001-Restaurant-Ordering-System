import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight } from 'lucide-react'

const SLIDE_MS = 620

function prefersReducedMotion() {
  if (typeof document !== 'undefined' && document.documentElement.classList.contains('reduce-motion')) {
    return true
  }
  return typeof window !== 'undefined' && typeof window.matchMedia === 'function'
    ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
    : false
}

export default function TestimonialCarousel({ notes }) {
  const count = notes.length
  const [position, setPosition] = useState(0)
  const [animate, setAnimate] = useState(true)
  const [step, setStep] = useState(0)
  const viewportRef = useRef(null)
  const trackRef = useRef(null)
  const lockRef = useRef(false)
  const timersRef = useRef([])
  const active = count > 0 ? position % count : 0

  function clearTimers() {
    timersRef.current.forEach((timer) => window.clearTimeout(timer))
    timersRef.current = []
  }

  useEffect(() => () => clearTimers(), [])

  useEffect(() => {
    const track = trackRef.current
    if (!track) return undefined
    const measure = () => {
      const slides = track.children
      if (slides.length >= 2) {
        setStep(slides[1].offsetLeft - slides[0].offsetLeft)
      } else if (slides.length === 1) {
        setStep(slides[0].offsetWidth)
      }
    }
    measure()
    let observer
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(measure)
      observer.observe(track)
      Array.from(track.children).forEach((slide) => observer.observe(slide))
    }
    window.addEventListener('resize', measure)
    return () => {
      if (observer) observer.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [count])

  /* After sliding onto the duplicated set, snap silently back to the real start. */
  useEffect(() => {
    if (position !== count) return undefined
    const timer = window.setTimeout(() => {
      setAnimate(false)
      setPosition(0)
      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => setAnimate(true))
      })
    }, SLIDE_MS)
    return () => window.clearTimeout(timer)
  }, [position, count])

  function move(direction) {
    if (count < 2) return
    if (prefersReducedMotion()) {
      clearTimers()
      lockRef.current = false
      setAnimate(false)
      setPosition((current) => {
        const base = current % count
        return (base + direction + count) % count
      })
      return
    }
    if (lockRef.current) return
    lockRef.current = true
    setAnimate(true)
    if (direction > 0) {
      setPosition((current) => (current >= count ? 0 : current) + 1)
      timersRef.current.push(window.setTimeout(() => { lockRef.current = false }, SLIDE_MS + 40))
    } else if (position === 0) {
      setAnimate(false)
      setPosition(count)
      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => {
          setAnimate(true)
          setPosition(count - 1)
          timersRef.current.push(window.setTimeout(() => { lockRef.current = false }, SLIDE_MS + 40))
        })
      })
    } else {
      setPosition((current) => current - 1)
      timersRef.current.push(window.setTimeout(() => { lockRef.current = false }, SLIDE_MS + 40))
    }
  }

  function goTo(target) {
    if (count < 2) return
    if (prefersReducedMotion()) {
      clearTimers()
      lockRef.current = false
      setAnimate(false)
      setPosition(target)
      return
    }
    if (lockRef.current) return
    lockRef.current = true
    setAnimate(true)
    setPosition(target)
    timersRef.current.push(window.setTimeout(() => { lockRef.current = false }, SLIDE_MS + 40))
  }

  function handleKeyDown(event) {
    if (event.key === 'ArrowLeft') {
      event.preventDefault()
      move(-1)
    } else if (event.key === 'ArrowRight') {
      event.preventDefault()
      move(1)
    }
  }

  const slides = [...notes, ...notes]

  return (
    <div
      className="hf-carousel"
      role="group"
      aria-roledescription="carousel"
      aria-label="Guest experiences"
      onKeyDown={handleKeyDown}
    >
      <button
        type="button"
        className="hf-carousel__btn hf-carousel__btn--prev"
        onClick={() => move(-1)}
        aria-label="Previous guest note"
      >
        <ArrowLeft size={17} aria-hidden="true" />
      </button>

      <div className="hf-carousel__viewport" ref={viewportRef}>
        <div
          className={`hf-carousel__track${animate ? ' is-animated' : ''}`}
          ref={trackRef}
          style={{ transform: `translate3d(${-position * step}px, 0, 0)` }}
        >
          {slides.map((note, index) => (
            <figure
              className="hf-note"
              key={`${note.author}-${index}`}
              aria-roledescription="slide"
              aria-label={`${(index % count) + 1} of ${count}`}
              aria-hidden={index >= count ? 'true' : undefined}
            >
              <span className="hf-note__mark" aria-hidden="true">&ldquo;</span>
              <blockquote className="hf-note__quote">{note.quote}</blockquote>
              <figcaption className="hf-note__author">&mdash; {note.author}</figcaption>
            </figure>
          ))}
        </div>
      </div>

      <button
        type="button"
        className="hf-carousel__btn hf-carousel__btn--next"
        onClick={() => move(1)}
        aria-label="Next guest note"
      >
        <ArrowRight size={17} aria-hidden="true" />
      </button>

      <div className="hf-carousel__dots" role="group" aria-label="Choose a guest note">
        {notes.map((note, index) => (
          <button
            key={note.author}
            type="button"
            className={`hf-carousel__dot${active === index ? ' is-active' : ''}`}
            onClick={() => goTo(index)}
            aria-label={`Show guest note ${index + 1} of ${count}`}
            aria-current={active === index ? 'true' : undefined}
          />
        ))}
      </div>

      <p className="hf-carousel__status hf-sr" aria-live="polite">
        {`Guest note ${active + 1} of ${count}`}
      </p>
    </div>
  )
}
