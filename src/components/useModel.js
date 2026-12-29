import { useEffect, useRef, useState } from 'react'

// Loads a 3D model once its box is near the screen. `ready` stays false when
// the browser can't draw 3D, so the page keeps showing its flat version.
export function useModel(load) {
  const host = useRef(null)
  const model = useRef(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    let gone = false
    const near = new IntersectionObserver(async ([entry]) => {
      if (!entry.isIntersecting) return
      near.disconnect()
      try {
        const create = await load()
        if (gone) return
        model.current = create(host.current)
        setReady(true)
      } catch (error) {
        console.info('3D model not available, showing the flat version.', error)
      }
    }, { rootMargin: '300px' })
    near.observe(host.current)
    return () => {
      gone = true
      near.disconnect()
      model.current?.dispose()
      model.current = null
      setReady(false)
    }
  }, [])

  return { host, model, ready }
}
