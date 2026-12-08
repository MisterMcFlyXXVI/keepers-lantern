import { Map as MLMapCtor, type Map as MLMap } from 'maplibre-gl'
import { useEffect, useRef, useState } from 'react'
import type { HistoricChart } from '../data/maps/historicCharts'

interface Props {
  map: MLMap
  chart: HistoricChart
  bounds?: [number, number, number, number]
  opacity: number
  compact: boolean
  /** A round brass lens, or a vertical curtain: the antique chart left, today's globe right. */
  mode?: 'spyglass' | 'split'
}

/**
 * The Spyglass Lens and the Split Curtain: a second, camera-locked globe that
 * draws only the antique chart, clipped to a circle (drag the brass rim or its
 * knob) or to everything left of a brass divider (drag the divider). The globe
 * underneath stays fully interactive through the glass.
 */
export function Spyglass({ map, chart, bounds, opacity, compact, mode = 'spyglass' }: Props) {
  const containerRef = useRef<HTMLDivElement>(null)
  const lensMapRef = useRef<MLMap | null>(null)
  const radius = compact ? 110 : 150
  const [pos, setPos] = useState(() => {
    const c = map.getContainer().getBoundingClientRect()
    return { x: c.width / 2, y: compact ? c.height * 0.38 : c.height / 2 }
  })
  const drag = useRef<{ dx: number; dy: number } | null>(null)
  const [width, setWidth] = useState(() => map.getContainer().getBoundingClientRect().width)
  useEffect(() => {
    const r = () => setWidth(map.getContainer().getBoundingClientRect().width)
    map.on('resize', r)
    return () => void map.off('resize', r)
  }, [map])

  // Create the lens globe and keep its camera locked to the main globe.
  useEffect(() => {
    if (!containerRef.current) return
    const lens = new MLMapCtor({
      container: containerRef.current,
      interactive: false,
      attributionControl: false,
      center: map.getCenter(),
      zoom: map.getZoom(),
      bearing: map.getBearing(),
      pitch: map.getPitch(),
      style: {
        version: 8,
        projection: { type: 'globe' },
        sources: {
          lens: {
            type: 'raster',
            tiles: [chart.tiles],
            tileSize: chart.tileSize,
            ...(bounds ? { bounds } : {}),
          },
        },
        layers: [{ id: 'lens', type: 'raster', source: 'lens', paint: { 'raster-opacity': opacity } }],
      },
    })
    lensMapRef.current = lens
    const sync = () =>
      // The main map's padding moves its centre off the middle of the screen (the reading
      // panel covers part of it); the lens must use the same padding to stay aligned.
      lens.jumpTo({ center: map.getCenter(), zoom: map.getZoom(), bearing: map.getBearing(), pitch: map.getPitch(), padding: map.getPadding() })
    const resize = () => lens.resize()
    sync()
    map.on('move', sync)
    map.on('resize', resize)
    return () => {
      map.off('move', sync)
      map.off('resize', resize)
      lens.remove()
      lensMapRef.current = null
    }
    // Opacity is applied separately below so the lens is not rebuilt on every slider step.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map, chart, bounds])

  useEffect(() => {
    const lens = lensMapRef.current
    if (!lens) return
    const apply = () => lens.getLayer('lens') && lens.setPaintProperty('lens', 'raster-opacity', opacity)
    if (lens.isStyleLoaded()) apply()
    else lens.once('style.load', apply)
  }, [opacity])

  const onPointerDown = (e: React.PointerEvent) => {
    e.stopPropagation()
    ;(e.currentTarget as Element).setPointerCapture(e.pointerId)
    drag.current = { dx: e.clientX - pos.x, dy: e.clientY - pos.y }
  }
  const onPointerMove = (e: React.PointerEvent) => {
    if (!drag.current) return
    const rect = map.getContainer().getBoundingClientRect()
    setPos({
      x: Math.min(rect.width, Math.max(0, e.clientX - drag.current.dx)),
      y: Math.min(rect.height, Math.max(0, e.clientY - drag.current.dy)),
    })
  }
  const onPointerUp = () => {
    drag.current = null
  }
  const nudge = (e: React.KeyboardEvent) => {
    const step = e.shiftKey ? 40 : 12
    const moves: Record<string, [number, number]> = {
      ArrowLeft: [-step, 0],
      ArrowRight: [step, 0],
      ArrowUp: [0, -step],
      ArrowDown: [0, step],
    }
    const m = moves[e.key]
    if (!m) return
    e.preventDefault()
    setPos((p) => ({ x: p.x + m[0], y: p.y + m[1] }))
  }

  if (mode === 'split') {
    const x = Math.max(0, Math.min(width, pos.x))
    const knobY = compact ? '34%' : '50%'
    return (
      <>
        <div ref={containerRef} className="kl-spyglass-map" style={{ clipPath: `inset(0 ${Math.max(0, width - x)}px 0 0)` }} aria-hidden="true" />
        <div className="kl-curtain pointer-events-none absolute top-0 z-[13]" style={{ left: x, bottom: 'var(--kl-ded-h, 0px)' }} data-curtain={Math.round(x)}>
          <span className="kl-curtain-line" />
          <span className="kl-curtain-tag kl-curtain-tag-left" style={{ top: `calc(${knobY} - 52px)` }} aria-hidden="true">
            Antique
          </span>
          <span className="kl-curtain-tag kl-curtain-tag-right" style={{ top: `calc(${knobY} - 52px)` }} aria-hidden="true">
            Today
          </span>
          <span
            role="slider"
            tabIndex={0}
            aria-label="Split curtain: antique chart on the left, today's globe on the right (arrow keys)"
            aria-valuemin={0}
            aria-valuemax={Math.round(width)}
            aria-valuenow={Math.round(x)}
            aria-valuetext={`${Math.round((x / Math.max(1, width)) * 100)}% antique chart`}
            onKeyDown={nudge}
            className="kl-curtain-knob kl-focus touch-none"
            style={{ top: knobY }}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
              <path d="M9 7 4 12l5 5M15 7l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
        </div>
      </>
    )
  }

  const size = radius * 2 + 40
  const knobAngle = Math.PI / 4
  const knob = { x: radius + 20 + radius * Math.cos(knobAngle), y: radius + 20 + radius * Math.sin(knobAngle) }
  const handlers = { onPointerDown, onPointerMove, onPointerUp, onPointerCancel: onPointerUp }

  return (
    <>
      <div
        ref={containerRef}
        className="kl-spyglass-map"
        style={{ clipPath: `circle(${radius}px at ${pos.x}px ${pos.y}px)` }}
        aria-hidden="true"
      />
      <svg
        width={size}
        height={size}
        className="pointer-events-none absolute z-[6] touch-none"
        style={{ left: pos.x - size / 2, top: pos.y - size / 2 }}
        role="group"
        aria-label="Spyglass lens"
      >
        <defs>
          <radialGradient id="kl-lens-vignette" cx="50%" cy="50%" r="50%">
            <stop offset="82%" stopColor="#000" stopOpacity="0" />
            <stop offset="100%" stopColor="#000" stopOpacity="0.35" />
          </radialGradient>
        </defs>
        <circle cx={size / 2} cy={size / 2} r={radius} fill="url(#kl-lens-vignette)" />
        {/* Wide invisible rim: the drag handle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="transparent"
          strokeWidth={22}
          style={{ pointerEvents: 'stroke', cursor: 'grab' }}
          {...handlers}
        />
        <circle cx={size / 2} cy={size / 2} r={radius + 3} fill="none" stroke="#7A5C25" strokeWidth={7} opacity={0.9} />
        <circle cx={size / 2} cy={size / 2} r={radius + 3} fill="none" stroke="#C8A252" strokeWidth={3} />
        <circle cx={size / 2} cy={size / 2} r={radius - 2} fill="none" stroke="#EAD9A8" strokeWidth={0.8} opacity={0.7} />
        {/* Knob: a 44px touch target */}
        <g
          role="slider"
          tabIndex={0}
          aria-label="Move spyglass lens (arrow keys)"
          aria-orientation="horizontal"
          aria-valuemin={0}
          aria-valuemax={Math.round(width)}
          aria-valuenow={Math.round(Math.max(0, Math.min(width, pos.x)))}
          aria-valuetext={`${Math.round((pos.x / Math.max(1, width)) * 100)}% across, ${Math.round(pos.y)} px down`}
          onKeyDown={nudge}
          style={{ pointerEvents: 'all', cursor: 'grab' }}
          className="kl-focus"
          {...handlers}
        >
          <circle cx={knob.x} cy={knob.y} r={22} fill="transparent" />
          <circle cx={knob.x} cy={knob.y} r={11} fill="#1A140C" stroke="#C8A252" strokeWidth={2.5} />
          <path
            d={`M${knob.x - 5} ${knob.y}h10M${knob.x} ${knob.y - 5}v10`}
            stroke="#C8A252"
            strokeWidth={1.6}
            strokeLinecap="round"
          />
        </g>
      </svg>
    </>
  )
}
