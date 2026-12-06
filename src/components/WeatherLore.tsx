import type { Conditions } from '../lib/marineWeather'

interface Rule {
  proverb: string
  /** What the live figures show that calls up the proverb. */
  because: string
}

const fmt = (n: number) => `${n > 0 ? '+' : n < 0 ? '−' : '±'}${Math.abs(n).toFixed(1)}`

/**
 * Traditional sailors' weather rules (most in the form FitzRoy and the
 * 19th-century almanacs gave them), chosen by the live glass, its three-hour
 * tendency, the humidity and the high, middle and low cloud decks.
 */
function readLore(c: Conditions): Rule[] {
  const out: Rule[] = []
  const p = c.pressureMslHpa
  const t = c.pressureTendency3h
  const glass = Number.isFinite(p) ? `${Math.round(p)} hPa` : 'the glass'

  if (Number.isFinite(t)) {
    if (t <= -3) {
      out.push({ proverb: 'When the glass falls low, prepare for a blow. Short notice, soon past.', because: `The glass has fallen ${fmt(t)} hPa in three hours to ${glass}: a quick fall, and a sharp blow that should not last.` })
    } else if (t <= -1) {
      out.push({ proverb: 'Long foretold, long last.', because: `A slow, steady fall of ${fmt(t)} hPa in three hours to ${glass}: weather that is a long time coming tends to stay.` })
    } else if (t >= 3 && p < 1008) {
      out.push({ proverb: 'Quick rise after low foretells a stronger blow.', because: `The glass is up ${fmt(t)} hPa in three hours from a low ${glass}: the wind often freshens behind a depression.` })
    } else if (t >= 1 && p >= 1018) {
      out.push({ proverb: 'When the glass rises high, let all your kites fly.', because: `A rising glass of ${glass} (${fmt(t)} hPa in three hours): settled weather building.` })
    }
  }

  if (c.cloudHigh >= 40 && c.cloudLow < 30 && c.cloudMid < 50) {
    out.push({ proverb: 'Mackerel sky and mares’ tails make lofty ships carry low sails.', because: `High cloud covers ${Math.round(c.cloudHigh)}% of the sky under clear lower decks: the cirrus that runs ahead of a warm front.` })
  }
  if (c.cloudHigh >= 60 && c.cloudMid >= 40 && c.cloudLow < 50) {
    out.push({ proverb: 'When the sun or moon is in its house, it will rain soon.', because: `A thickening high and middle veil (${Math.round(c.cloudHigh)}% high, ${Math.round(c.cloudMid)}% middle) is where halos form before rain.` })
  }
  if (c.cloudLow < 15 && c.cloudMid < 15 && c.cloudHigh > 0 && c.cloudHigh < 40) {
    out.push({ proverb: 'The higher the clouds, the finer the weather.', because: `Only thin high cloud (${Math.round(c.cloudHigh)}%) and nothing low or middle.` })
  }
  if (c.weatherCode >= 80 && c.weatherCode <= 99) {
    out.push({ proverb: 'When clouds appear like rocks and towers, the earth’s refreshed by frequent showers.', because: 'Showers or thunder are reported now: towering cumulus overhead.' })
  }

  const raining = c.precipMm > 0 || (c.weatherCode >= 51 && c.weatherCode <= 67)
  if (raining && c.windKn < 15) {
    out.push({ proverb: 'Rain before wind, topsail sheets and halyards mind.', because: `Rain is falling with the wind still light (${Math.round(c.windKn)} kn): the wind may follow it.` })
  } else if (!raining && c.windKn >= 22 && Number.isFinite(t) && t < 0) {
    out.push({ proverb: 'Wind before rain, soon you may make sail again.', because: `A fresh ${Math.round(c.windKn)} kn wind under a falling glass, with no rain yet.` })
  }

  if (c.humidity >= 95 && c.cloudCover < 30 && !raining) {
    out.push({ proverb: 'When the dew is on the grass, rain will never come to pass.', because: `Saturated air (${Math.round(c.humidity)}% humidity) under a clear sky: dew and mist, not rain.` })
  }
  return out.slice(0, 4)
}

/** The Mariner Weather Lore & Cloud Proverb callout for the Sky & Sea panel. */
export function WeatherLore({ c }: { c: Conditions }) {
  const rules = readLore(c)
  return (
    <aside className="kl-parchment rounded-md px-4 py-3.5" aria-label="Mariner weather lore and cloud proverbs">
      <span className="font-mono text-[0.6rem] uppercase tracking-[0.14em] text-[#6b4a22]">Mariner Weather Lore &amp; Cloud Proverbs</span>
      <p className="mt-1 font-mono text-[0.66rem] tabular-nums text-[#5a4122]">
        {`Glass ${Number.isFinite(c.pressureMslHpa) ? Math.round(c.pressureMslHpa) : '—'} hPa`}
        {Number.isFinite(c.pressureTendency3h) ? ` (${fmt(c.pressureTendency3h)} in 3 h)` : ''}
        {` · Humidity ${Number.isFinite(c.humidity) ? Math.round(c.humidity) : '—'}% · Cloud H ${Math.round(c.cloudHigh)} / M ${Math.round(c.cloudMid)} / L ${Math.round(c.cloudLow)}%`}
      </p>
      {rules.length ? (
        <ul className="mt-2.5 flex flex-col gap-2.5">
          {rules.map((r) => (
            <li key={r.proverb}>
              <blockquote className="font-serif text-[1rem] italic leading-snug text-[#3b2a16]">“{r.proverb}”</blockquote>
              <p className="mt-0.5 font-serif text-[0.84rem] leading-snug text-[#5a4122]">{r.because}</p>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-2 font-serif text-[0.92rem] italic text-[#3b2a16]">No old rule fits the sky just now: the glass is quiet and the clouds say little.</p>
      )}
      <p className="mt-2.5 border-t border-[#8a6a3a]/40 pt-1.5 font-serif text-[0.74rem] text-[#5a4122]">
        Traditional sea lore read against the model’s figures for this point: colour, not a forecast.
      </p>
    </aside>
  )
}
