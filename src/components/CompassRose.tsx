import type { Map as MLMap } from 'maplibre-gl'
import { useEffect, useRef, useState, type CSSProperties } from 'react'

interface Props {
  map: MLMap
  style?: CSSProperties
}

/**
 * A brass compass rose that turns with the globe. North on the rose always points
 * to true north on the map; tapping it eases the view back to north-up and flat.
 */
export function CompassRose({ map, style }: Props) {
  const rose = useRef<SVGGElement>(null)
  const [off, setOff] = useState(() => Math.abs(map.getBearing()) > 0.5 || map.getPitch() > 0.5)
  const [heading, setHeading] = useState(() => Math.round(map.getBearing()))

  useEffect(() => {
    const sync = () => {
      const b = map.getBearing()
      if (rose.current) rose.current.style.transform = `rotate(${-b}deg)`
      setOff(Math.abs(b) > 0.5 || map.getPitch() > 0.5)
      setHeading(Math.round(((b % 360) + 360) % 360))
    }
    sync()
    map.on('rotate', sync)
    map.on('pitch', sync)
    return () => {
      map.off('rotate', sync)
      map.off('pitch', sync)
    }
  }, [map])

  return (
    <button
      type="button"
      onClick={() => map.easeTo({ bearing: 0, pitch: 0, duration: 700 })}
      aria-label={off ? `Compass: the view is turned to ${heading}° and tilted ${Math.round(map.getPitch())}°. Reset to north, flat.` : 'Compass: north is up. Reset to north.'}
      title={off ? 'Reset to north' : 'North is up'}
      data-compass
      data-bearing={heading}
      className={`kl-compass kl-focus kl-glass absolute z-10 grid h-12 w-12 place-items-center rounded-full ${off ? 'is-off' : ''}`}
      style={style}
    >
      <svg viewBox="0 0 48 48" className="h-11 w-11" aria-hidden="true">
        <circle cx="24" cy="24" r="21.5" fill="none" stroke="var(--kl-pin-brass)" strokeWidth="1.2" />
        <circle cx="24" cy="24" r="18.4" fill="none" stroke="var(--kl-pin-brass)" strokeWidth=".6" strokeDasharray="1 2.6" opacity=".75" />
        <g ref={rose} style={{ transformOrigin: '24px 24px', transition: 'transform 60ms linear' }}>
          {/* Intercardinal points */}
          <path d="M24 24 32.5 15.5 26 24 32.5 32.5 24 24 15.5 32.5 22 24 15.5 15.5z" fill="var(--kl-pin-brass)" opacity=".45" />
          {/* South, east and west */}
          <path d="M24 40 21.4 26.6 24 24 26.6 26.6z M40 24 26.6 26.6 24 24 26.6 21.4z M8 24 21.4 21.4 24 24 21.4 26.6z" fill="var(--kl-pin-brass)" opacity=".85" />
          {/* North: the bright point */}
          <path d="M24 8 26.6 21.4 24 24 21.4 21.4z" fill="#E5484D" />
          <path d="M24 8 24 24 21.4 21.4z" fill="#B23236" />
          <text x="24" y="6.9" textAnchor="middle" fontSize="5.2" fontFamily="var(--font-mono)" fontWeight="700" fill="var(--kl-text)">
            N
          </text>
          <circle cx="24" cy="24" r="1.6" fill="var(--kl-pin-brass)" />
        </g>
      </svg>
    </button>
  )
}
