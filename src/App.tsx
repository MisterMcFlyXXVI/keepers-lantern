import { useEffect, useState } from 'react'
import { BottomSheet, type SheetSnap } from './components/BottomSheet'
import { DesktopControlBar, MobileControlBar, type AtlasControls } from './components/ControlBar'
import { Globe, type LngLat } from './components/Globe'
import { ReadingContent } from './components/ReadingContent'
import { ReadingDrawer } from './components/ReadingDrawer'
import { useMediaQuery } from './hooks/useMediaQuery'
import type { BaseMapId } from './lib/basemaps'

export type Theme = 'night' | 'vellum'

const THEME_COLOR: Record<Theme, string> = { night: '#0B131E', vellum: '#F4EFE6' }

function useStoredState<T extends string>(key: string, fallback: T, allowed: readonly T[]) {
  const [value, setValue] = useState<T>(() => {
    const stored = localStorage.getItem(key) as T | null
    return stored && allowed.includes(stored) ? stored : fallback
  })
  useEffect(() => localStorage.setItem(key, value), [key, value])
  return [value, setValue] as const
}

export default function App() {
  const isDesktop = useMediaQuery('(min-width: 768px)')

  const [theme, setTheme] = useStoredState<Theme>('kl.theme', 'night', ['night', 'vellum'])
  const [baseMap, setBaseMap] = useStoredState<BaseMapId>('kl.basemap', 'satellite', ['satellite', 'dark', 'voyager'])
  const [seamarks, setSeamarks] = useState(false)
  const [terminator, setTerminator] = useState(true)

  const [selected, setSelected] = useState<LngLat | null>(null)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [snap, setSnap] = useState<SheetSnap>('peek')

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME_COLOR[theme])
  }, [theme])

  const handleSelect = (point: LngLat) => {
    setSelected(point)
    setDrawerOpen(true)
    setSnap((s) => (s === 'peek' ? 'half' : s))
  }

  const controls: AtlasControls = {
    theme,
    setTheme,
    baseMap,
    setBaseMap,
    seamarks,
    setSeamarks,
    terminator,
    setTerminator,
  }

  return (
    <main className="relative h-dvh w-full overflow-hidden bg-space">
      <Globe
        baseMap={baseMap}
        seamarks={seamarks}
        terminator={terminator}
        theme={theme}
        selected={selected}
        onSelect={handleSelect}
      />

      {isDesktop ? (
        <>
          <DesktopControlBar {...controls} />
          <ReadingDrawer
            open={drawerOpen}
            onClose={() => {
              setDrawerOpen(false)
              setSelected(null)
            }}
          >
            <ReadingContent point={selected} />
          </ReadingDrawer>
        </>
      ) : (
        <>
          <MobileControlBar {...controls} />
          <BottomSheet snap={snap} onSnapChange={setSnap}>
            <ReadingContent point={selected} />
          </BottomSheet>
        </>
      )}
    </main>
  )
}
