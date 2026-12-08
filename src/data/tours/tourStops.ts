import type { Selection } from '../../state'
import { isWaypoint } from '../../lib/curves'
import { VOYAGES } from '../voyages/voyages'

/** Tour stops that name a voyage stop which is not on that voyage; `npm run check` fails on any. */
export const TOUR_WAYPOINT_MISSES: { voyageId: string; name: string }[] = []

/** A tour stop on a voyage, found by the stop's exact name. */
export const waypoint = (voyageId: string, name: string): Selection => {
  const index = VOYAGES.find((v) => v.id === voyageId)?.route.filter(isWaypoint).findIndex((w) => w.name === name) ?? -1
  if (index < 0) TOUR_WAYPOINT_MISSES.push({ voyageId, name })
  return { kind: 'waypoint', voyageId, index: Math.max(0, index) }
}
