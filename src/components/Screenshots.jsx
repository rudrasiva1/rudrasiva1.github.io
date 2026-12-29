import { useRef, useState } from 'react'
import { tilt } from './tilt.js'

export default function Screenshots({ shots }) {
  const viewer = useRef(null)
  const [open, setOpen] = useState(null)
  const show = (shot) => { setOpen(shot); viewer.current.showModal() }

  return (
    <div className="shots">
      {shots.map((shot) => (
        <figure key={shot.label}>
          {shot.file ? (
            <button type="button" className="shot-picture" onClick={() => show(shot)} {...tilt}>
              <img src={shot.file} alt={`${shot.label}. Select to enlarge.`} loading="lazy" />
            </button>
          ) : (
            <div className="shot-picture empty" {...tilt}>[Add screenshot]</div>
          )}
          <figcaption>{shot.label}</figcaption>
        </figure>
      ))}
      <dialog
        ref={viewer}
        className="viewer"
        aria-label={open?.label}
        onClick={(e) => e.target === viewer.current && viewer.current.close()}
      >
        {open && (
          <>
            <div>
              <span>{open.label}</span>
              <button type="button" onClick={() => viewer.current.close()}>Close</button>
            </div>
            <img src={open.file} alt={open.label} />
          </>
        )}
      </dialog>
    </div>
  )
}
