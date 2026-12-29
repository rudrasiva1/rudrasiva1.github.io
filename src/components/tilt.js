// Spread onto an element to make it lean towards the mouse pointer.
export const tilt = {
  onPointerMove(e) {
    if (e.pointerType !== 'mouse' || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const box = e.currentTarget.getBoundingClientRect()
    const x = (e.clientX - box.left) / box.width - 0.5
    const y = (e.clientY - box.top) / box.height - 0.5
    e.currentTarget.style.setProperty('--ry', `${x * 12}deg`)
    e.currentTarget.style.setProperty('--rx', `${y * -9}deg`)
  },
  onPointerLeave(e) {
    e.currentTarget.style.setProperty('--ry', '0deg')
    e.currentTarget.style.setProperty('--rx', '0deg')
  },
}
