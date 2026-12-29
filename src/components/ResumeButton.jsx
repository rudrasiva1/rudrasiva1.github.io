import { useState } from 'react'
import { profile } from '../data/profile.js'

// The preview build runs in a frame that blocks downloads, so it says so
// instead of leaving a button that seems to do nothing.
const isPreview = import.meta.env.VITE_PREVIEW === '1'

export default function ResumeButton({ className }) {
  const [note, setNote] = useState(false)

  if (!isPreview) {
    return (
      <a className={className} href={profile.resume} download>
        Download resume
      </a>
    )
  }
  return (
    <button className={className} type="button" onClick={() => setNote(true)} aria-live="polite">
      {note ? 'Downloads work on the live site' : 'Download resume'}
    </button>
  )
}
