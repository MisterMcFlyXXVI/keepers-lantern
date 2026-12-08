/**
 * Pin bubbles: when the globe is zoomed out, pins that sit almost on top of each
 * other on screen are folded into one brass bubble showing how many it holds.
 * Tapping a bubble zooms in until they come apart. Grouping is greedy over a
 * screen grid, so it stays cheap with hundreds of pins.
 */

export interface ClusterInput<T> {
  item: T
  x: number
  y: number
}

export interface ClusterGroup<T> {
  x: number
  y: number
  members: ClusterInput<T>[]
}

/**
 * Groups points lying within `radius` px of a group's first point. Inputs are
 * taken in the order given, so put the pins that should seed groups first.
 */
export function groupByScreen<T>(points: ClusterInput<T>[], radius: number): ClusterGroup<T>[] {
  const groups: (ClusterGroup<T> & { sx: number; sy: number })[] = []
  const grid = new Map<string, number[]>()
  const cell = (x: number, y: number) => `${Math.floor(x / radius)},${Math.floor(y / radius)}`
  for (const p of points) {
    const cx = Math.floor(p.x / radius)
    const cy = Math.floor(p.y / radius)
    let found = -1
    let bestD = radius
    for (let dx = -1; dx <= 1 && found < 0; dx++)
      for (let dy = -1; dy <= 1; dy++) {
        for (const gi of grid.get(`${cx + dx},${cy + dy}`) ?? []) {
          const g = groups[gi]
          const d = Math.hypot(g.sx - p.x, g.sy - p.y)
          if (d <= bestD) {
            bestD = d
            found = gi
          }
        }
      }
    if (found >= 0) {
      groups[found].members.push(p)
      continue
    }
    const key = cell(p.x, p.y)
    groups.push({ x: p.x, y: p.y, sx: p.x, sy: p.y, members: [p] })
    const list = grid.get(key)
    if (list) list.push(groups.length - 1)
    else grid.set(key, [groups.length - 1])
  }
  const centre = (g: ClusterGroup<T>) => {
    g.x = g.members.reduce((s, m) => s + m.x, 0) / g.members.length
    g.y = g.members.reduce((s, m) => s + m.y, 0) / g.members.length
  }
  groups.forEach(centre)
  // Bubbles grow with their count and drift to their members' middle, so two can
  // end up overlapping: fold any pair that touches until none do.
  const out: ClusterGroup<T>[] = groups
  for (let merged = true; merged; ) {
    merged = false
    for (let i = 0; i < out.length && !merged; i++)
      for (let j = i + 1; j < out.length; j++) {
        const a = out[i]
        const b = out[j]
        if (a.members.length < 2 && b.members.length < 2) continue
        const reach = (bubbleSize(a.members.length) + bubbleSize(b.members.length)) / 2 + 2
        if (Math.hypot(a.x - b.x, a.y - b.y) >= reach) continue
        a.members.push(...b.members)
        centre(a)
        out.splice(j, 1)
        merged = true
        break
      }
  }
  return out
}

/** A bubble's diameter in px (a lone pin counts as a dot about 14px across). */
export function bubbleSize(count: number) {
  return count < 2 ? 14 : Math.round(Math.min(38, 22 + Math.log2(count) * 3.5))
}

/** The bubble's button: a brass ring with the count, sized gently by how many it holds. */
export function clusterBubble(onActivate: () => void): HTMLButtonElement {
  const el = document.createElement('button')
  el.type = 'button'
  el.className = 'kl-cluster'
  el.tabIndex = -1
  el.addEventListener('click', (e) => {
    e.stopPropagation()
    onActivate()
  })
  // Keep the map from starting a drag when a bubble is pressed.
  el.addEventListener('mousedown', (e) => e.stopPropagation())
  el.addEventListener('touchstart', (e) => e.stopPropagation(), { passive: true })
  const n = document.createElement('span')
  n.className = 'kl-cluster-count'
  el.appendChild(n)
  return el
}

export function setBubbleCount(el: HTMLElement, count: number) {
  const n = el.firstElementChild as HTMLElement
  n.textContent = count > 99 ? '99+' : String(count)
  const size = bubbleSize(count)
  el.style.setProperty('--kl-cluster-size', `${size}px`)
  el.setAttribute('aria-label', `${count} places close together. Zoom in to separate them.`)
  el.title = `${count} places here · tap to zoom in`
}
