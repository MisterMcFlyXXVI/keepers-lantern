import { arrow, battle, fc, front, zone, type Campaign, type LonLat } from './wartimeGeo'

/**
 * The American Revolutionary War, 1775–1783, in six phases. Zones after the
 * Atlas of Early American History (Cappon, 1976) and Esposito's West Point Atlas
 * of American Wars; British-held enclaves drawn small, as they were.
 */

const NEW_ENGLAND: LonLat[] = [[-73.5, 41.0], [-73.3, 45.0], [-71.5, 45.0], [-70.0, 46.0], [-69.2, 47.4], [-67.8, 47.0], [-67.0, 44.8], [-69.8, 43.6], [-70.0, 41.2], [-71.9, 41.0]]
const MIDDLE_SOUTH: LonLat[] = [[-73.3, 45.0], [-74.7, 45.0], [-76.3, 43.6], [-79.0, 43.3], [-79.8, 42.25], [-80.5, 42.0], [-80.5, 39.7], [-79.6, 38.5], [-80.6, 37.3], [-81.8, 36.5], [-83.2, 35.0], [-83.0, 34.5], [-82.3, 33.4], [-81.5, 31.8], [-81.9, 30.7], [-81.3, 30.7], [-80.0, 32.5], [-75.4, 35.2], [-75.0, 38.4], [-73.8, 40.3], [-73.5, 41.0]]
/** The Thirteen Colonies to the Proclamation Line of 1763. */
const COLONIES: LonLat[] = [[-67.0, 44.8], [-67.8, 47.0], [-69.2, 47.4], [-70.0, 46.0], [-71.5, 45.0], [-74.7, 45.0], [-76.3, 43.6], [-79.0, 43.3], [-79.8, 42.25], [-80.5, 42.0], [-80.5, 39.7], [-79.6, 38.5], [-80.6, 37.3], [-81.8, 36.5], [-83.2, 35.0], [-83.0, 34.5], [-82.3, 33.4], [-81.5, 31.8], [-81.9, 30.7], [-81.3, 30.7], [-80.0, 32.5], [-75.4, 35.2], [-75.0, 38.4], [-73.8, 40.3], [-70.0, 41.2], [-69.8, 43.6]]
const QUEBEC: LonLat[] = [[-74.7, 45.0], [-71.5, 45.0], [-70.0, 46.0], [-69.2, 47.4], [-67.8, 47.0], [-64.5, 48.0], [-64.0, 49.5], [-60.0, 50.3], [-66.0, 52.0], [-75.0, 51.0], [-79.5, 47.0], [-77.0, 46.0], [-76.3, 43.6]]
const NOVA_SCOTIA: LonLat[] = [[-67.0, 44.8], [-67.8, 47.0], [-64.5, 48.0], [-61.0, 47.5], [-59.7, 46.0], [-61.0, 45.0], [-66.0, 43.4]]
const FLORIDAS: LonLat[] = [[-81.9, 30.7], [-81.3, 30.7], [-80.0, 27.0], [-80.1, 25.2], [-81.8, 24.5], [-82.8, 27.5], [-84.0, 29.9], [-87.5, 30.2], [-89.6, 30.15], [-91.2, 31.0], [-85.0, 31.0], [-84.9, 30.7]]
const EAST_FLORIDA: LonLat[] = [[-81.9, 30.7], [-81.3, 30.7], [-80.0, 27.0], [-80.1, 25.2], [-81.8, 24.5], [-82.8, 27.5], [-84.0, 29.9], [-85.0, 30.5], [-84.9, 30.7]]
const WEST_FLORIDA: LonLat[] = [[-85.0, 30.5], [-87.5, 30.2], [-89.6, 30.15], [-91.2, 31.0], [-85.0, 31.0]]
const LOUISIANA: LonLat[] = [[-89.0, 29.0], [-89.6, 30.15], [-91.2, 31.0], [-91.4, 33.0], [-90.2, 35.5], [-89.5, 36.5], [-90.2, 38.6], [-94.5, 38.6], [-94.5, 29.5]]
const NEW_YORK_CITY: LonLat[] = [[-74.3, 40.45], [-72.0, 40.9], [-71.85, 41.1], [-73.7, 40.95], [-73.95, 40.88], [-74.05, 40.72], [-74.3, 40.65]]
const NEWPORT: LonLat[] = [[-71.45, 41.45], [-71.2, 41.45], [-71.2, 41.65], [-71.45, 41.65]]
const BOSTON: LonLat[] = [[-71.15, 42.3], [-70.95, 42.3], [-70.95, 42.42], [-71.15, 42.42]]
const PHILADELPHIA: LonLat[] = [[-75.35, 39.85], [-75.0, 39.85], [-75.0, 40.1], [-75.35, 40.1]]
const GEORGIA_ROYAL: LonLat[] = [[-81.4, 30.7], [-80.85, 32.05], [-81.9, 33.55], [-82.4, 33.3], [-81.9, 31.2]]
const LOWCOUNTRY: LonLat[] = [[-80.85, 32.05], [-79.0, 33.4], [-79.4, 33.8], [-80.6, 33.3], [-81.4, 32.5]]
const USA_1783: LonLat[] = [[-67.0, 44.8], [-67.8, 47.0], [-69.2, 47.4], [-70.0, 46.0], [-71.5, 45.0], [-74.7, 45.0], [-76.3, 43.6], [-79.0, 43.3], [-79.8, 42.25], [-83.0, 41.8], [-82.5, 43.0], [-84.0, 46.0], [-88.0, 48.0], [-95.15, 49.35], [-95.2, 47.2], [-91.2, 43.5], [-91.0, 40.0], [-89.5, 36.5], [-91.2, 31.0], [-85.0, 31.0], [-84.9, 30.7], [-81.9, 30.7], [-81.3, 30.7], [-80.0, 32.5], [-75.4, 35.2], [-75.0, 38.4], [-73.8, 40.3], [-70.0, 41.2], [-69.8, 43.6]]
const CANADA_1783: LonLat[] = [[-67.0, 44.8], [-66.0, 43.4], [-59.7, 46.0], [-60.0, 50.3], [-66.0, 52.0], [-80.0, 52.0], [-95.15, 49.35], [-88.0, 48.0], [-84.0, 46.0], [-82.5, 43.0], [-83.0, 41.8], [-79.8, 42.25], [-79.0, 43.3], [-76.3, 43.6], [-74.7, 45.0], [-71.5, 45.0], [-70.0, 46.0], [-69.2, 47.4], [-67.8, 47.0]]
const TREATY_LINE: LonLat[] = [[-67.0, 44.8], [-67.8, 47.0], [-69.2, 47.4], [-70.0, 46.0], [-71.5, 45.0], [-74.7, 45.0], [-76.3, 43.6], [-79.0, 43.3], [-79.8, 42.25], [-83.0, 41.8], [-82.5, 43.0], [-84.0, 46.0], [-88.0, 48.0], [-95.15, 49.35]]

const crownNorth = () => zone('crown', 'core', 'British North America: Quebec & Nova Scotia', QUEBEC, NOVA_SCOTIA)

export const REVOLUTION: Campaign = {
  id: 'american-revolution',
  title: 'American Revolutionary War',
  short: 'American Revolution',
  span: '1775–1783',
  sides: [
    { faction: 'continental', label: 'Continental (Patriot) & allies' },
    { faction: 'crown', label: 'British Crown' },
  ],
  palette: { continental: '#2B5B84', crown: '#8B2635', neutral: '#8E8A7E', contested: '#C9A13B' },
  labels: { neutral: 'Neutral / Spanish', contested: 'Contested' },
  sources: 'Zones after Cappon’s Atlas of Early American History and Esposito’s West Point Atlas of American Wars; coasts from Natural Earth.',
  phases: [
    {
      phaseId: 'apr-1775',
      dateLabel: 'Apr 1775',
      isoDate: '1775-04-19',
      title: 'Lexington, Concord & the Siege of Boston',
      badge: 'Lexington & Concord',
      strategicSummary:
        'On the night of 18 April 1775 General Gage sends 700 regulars to seize the militia’s powder at Concord. Warned by Paul Revere and William Dawes, minutemen meet them on Lexington Green at dawn; at Concord’s North Bridge the militia fire the “shot heard round the world”, and the column is harried all the way back to Boston. Within days 15,000 New Englanders besiege the city. In May Ticonderoga is seized; in June the British take Bunker Hill at terrible cost; and in the autumn the Americans invade Canada.',
      commanders: [
        { faction: 'continental', names: ['George Washington (from July)', 'Artemas Ward', 'Israel Putnam', 'Benedict Arnold', 'Richard Montgomery'] },
        { faction: 'crown', names: ['Thomas Gage', 'William Howe', 'Guy Carleton', 'Francis Smith'] },
      ],
      turningPointBattle: 'Battle of Bunker Hill',
      focus: { center: [-71.8, 42.6], zoom: 6.0 },
      zones: fc([
        zone('continental', 'core', 'New England in arms', NEW_ENGLAND),
        zone('contested', 'contested', 'Middle & Southern colonies: Patriot committees against royal governors', MIDDLE_SOUTH),
        zone('crown', 'occupied', 'Besieged Boston', BOSTON),
        crownNorth(),
        zone('crown', 'core', 'British East & West Florida', FLORIDAS),
        zone('neutral', 'core', 'Spanish Louisiana', LOUISIANA),
      ]),
      frontlines: fc([front('Siege lines around Boston', [[-71.09, 42.33], [-71.12, 42.37], [-71.1, 42.39], [-71.07, 42.4]])]),
      campaignArrows: fc([
        arrow('offensive', 'crown', 'Smith’s column to Concord, night of 18–19 April', [[-71.06, 42.36], [-71.15, 42.41], [-71.23, 42.45], [-71.35, 42.46]]),
        arrow('retreat', 'crown', 'The running fight back to Charlestown', [[-71.35, 42.465], [-71.23, 42.455], [-71.15, 42.42], [-71.07, 42.38]]),
        arrow('offensive', 'continental', 'Allen & Arnold seize Ticonderoga, 10 May', [[-73.2, 42.88], [-73.3, 43.4], [-73.39, 43.84]]),
        arrow('offensive', 'continental', 'Montgomery up Lake Champlain to Montreal', [[-73.4, 43.9], [-73.3, 45.0], [-73.55, 45.5]]),
        arrow('offensive', 'continental', 'Arnold through the Maine wilderness to Quebec', [[-69.8, 44.0], [-70.3, 45.6], [-71.21, 46.81]]),
      ]),
      keyBattles: [
        battle('Lexington Green', -71.2298, 42.4494, '19 Apr 1775', '1775-04-19', 'At about 5 a.m. some 77 militiamen under Captain John Parker face the British advance guard. A shot rings out, no one knows from where; eight Americans are killed.'),
        battle('Concord, North Bridge', -71.3505, 42.4687, '19 Apr 1775', '1775-04-19', 'Militia gathering on the hill above the bridge see smoke rising from the town and march down. The regulars fire; the militia return fire, by order, for the first time. Emerson called it “the shot heard round the world”.'),
        battle('Battle of Bunker Hill', -71.0607, 42.3763, '17 Jun 1775', '1775-06-17', 'Howe’s regulars storm the redoubt on Breed’s Hill three times and take it when the defenders run out of powder. More than 1,000 of the 2,400 attackers fall.'),
        battle('Capture of Fort Ticonderoga', -73.3875, 43.8417, '10 May 1775', '1775-05-10', 'Ethan Allen’s Green Mountain Boys and Benedict Arnold surprise the sleeping garrison. Its cannon are hauled to Boston by Henry Knox that winter.'),
        battle('Battle of Quebec', -71.2075, 46.8139, '31 Dec 1775', '1775-12-31', 'Montgomery and Arnold attack the walled city in a blizzard. Montgomery is killed and Arnold wounded; the invasion of Canada has failed.'),
      ],
    },
    {
      phaseId: 'nov-1776',
      dateLabel: 'Nov 1776',
      isoDate: '1776-11-20',
      title: 'British Capture of New York & the Retreat Across New Jersey',
      badge: 'New York & the Retreat',
      strategicSummary:
        'The British leave Boston in March 1776 and return in overwhelming force to New York: 32,000 men under the Howe brothers. Washington is beaten on Long Island in August, escapes across the East River by night, and loses Manhattan, then Fort Washington and its 2,800 men on 16 November. Through November and early December his shrinking army retreats across New Jersey and over the Delaware. Thomas Paine writes “These are the times that try men’s souls.” On 26 December Washington strikes back at Trenton.',
      commanders: [
        { faction: 'continental', names: ['George Washington', 'Nathanael Greene', 'Charles Lee', 'Benedict Arnold'] },
        { faction: 'crown', names: ['William Howe', 'Richard Howe', 'Charles Cornwallis', 'Guy Carleton'] },
      ],
      turningPointBattle: 'Battle of Trenton',
      focus: { center: [-74.3, 40.6], zoom: 6.4 },
      zones: fc([
        zone('continental', 'core', 'The United States (independence declared 4 July 1776)', COLONIES),
        zone('crown', 'occupied', 'British-occupied New York City, Staten & Long Island', NEW_YORK_CITY),
        zone('contested', 'contested', 'New Jersey overrun, December 1776', [[-74.05, 40.72], [-74.3, 40.6], [-74.85, 40.1], [-74.5, 39.5], [-74.0, 40.2]]),
        zone('crown', 'occupied', 'Newport (taken 8 Dec)', NEWPORT),
        crownNorth(),
        zone('crown', 'core', 'British East & West Florida', FLORIDAS),
        zone('neutral', 'core', 'Spanish Louisiana', LOUISIANA),
      ]),
      frontlines: fc([
        front('The Delaware River line, December', [[-75.07, 40.55], [-74.95, 40.35], [-74.77, 40.22], [-74.9, 40.05], [-75.1, 39.95]]),
        front('Lake Champlain frontier', [[-73.45, 44.3], [-73.4, 43.85]]),
      ]),
      campaignArrows: fc([
        arrow('amphibious', 'crown', 'The Howes land on Long Island, 22 Aug', [[-73.2, 40.2], [-73.8, 40.4], [-74.02, 40.6]]),
        arrow('retreat', 'continental', 'Washington’s retreat across New Jersey', [[-74.0, 40.85], [-74.45, 40.5], [-74.77, 40.22], [-74.92, 40.3]]),
        arrow('offensive', 'crown', 'Cornwallis’ pursuit', [[-73.97, 40.86], [-74.4, 40.55], [-74.72, 40.25]]),
        arrow('offensive', 'crown', 'Carleton’s flotilla up Lake Champlain', [[-73.3, 45.05], [-73.4, 44.6], [-73.42, 44.1]]),
        arrow('offensive', 'continental', 'Across the Delaware to Trenton, 25–26 Dec', [[-74.87, 40.29], [-74.8, 40.25], [-74.76, 40.22]]),
      ]),
      keyBattles: [
        battle('Battle of Long Island', -73.99, 40.66, '27 Aug 1776', '1776-08-27', 'Howe outflanks the American lines through the unguarded Jamaica Pass. Two nights later, under fog, Washington ferries his whole army back to Manhattan.'),
        battle('Fall of Fort Washington', -73.94, 40.85, '16 Nov 1776', '1776-11-16', 'Hessian and British troops storm the last American stronghold on Manhattan, taking 2,800 prisoners: the worst American defeat of the war to date.'),
        battle('Battle of Valcour Island', -73.42, 44.6, '11 Oct 1776', '1776-10-11', 'Arnold’s makeshift gunboat fleet is destroyed on Lake Champlain, but delays the British invasion from Canada for a year.'),
        battle('Battle of Trenton', -74.76, 40.22, '26 Dec 1776', '1776-12-26', 'After crossing the ice-choked Delaware on Christmas night, Washington’s 2,400 men surprise the Hessian garrison at dawn and take some 900 prisoners.'),
      ],
    },
    {
      phaseId: 'oct-1777',
      dateLabel: 'Oct 1777',
      isoDate: '1777-10-17',
      title: 'The Saratoga Turning Point & the Valley Forge Winter',
      badge: 'Saratoga & Valley Forge',
      strategicSummary:
        'Britain plans to split New England from the other states along the Hudson. Burgoyne comes south from Canada, retakes Ticonderoga, and is slowed by forest and felled trees, while Howe sails instead to take Philadelphia. At Saratoga, Gates and Arnold check Burgoyne at Freeman’s Farm and Bemis Heights; surrounded, he surrenders his whole army on 17 October. The victory brings France into the war. Washington, beaten at Brandywine and Germantown, winters at Valley Forge.',
      commanders: [
        { faction: 'continental', names: ['George Washington', 'Horatio Gates', 'Benedict Arnold', 'Daniel Morgan', 'Baron von Steuben'] },
        { faction: 'crown', names: ['John Burgoyne', 'William Howe', 'Barry St. Leger', 'Henry Clinton'] },
      ],
      turningPointBattle: 'Battles of Saratoga',
      focus: { center: [-74.5, 41.8], zoom: 5.8 },
      zones: fc([
        zone('continental', 'core', 'The United States', COLONIES),
        zone('crown', 'occupied', 'British-occupied New York City', NEW_YORK_CITY),
        zone('crown', 'occupied', 'British-occupied Philadelphia (26 Sep)', PHILADELPHIA),
        zone('crown', 'occupied', 'Newport', NEWPORT),
        zone('contested', 'contested', 'Burgoyne’s corridor: Lake Champlain to the Hudson', [[-73.7, 42.95], [-73.4, 42.95], [-73.2, 45.0], [-73.6, 45.0]]),
        crownNorth(),
        zone('crown', 'core', 'British East & West Florida', FLORIDAS),
        zone('neutral', 'core', 'Spanish Louisiana', LOUISIANA),
      ]),
      frontlines: fc([
        front('Bemis Heights lines', [[-73.68, 42.99], [-73.64, 43.0], [-73.61, 43.0]]),
        front('Continental lines around occupied Philadelphia', [[-75.6, 40.1], [-75.3, 40.15], [-75.1, 40.2], [-74.9, 40.15]]),
      ]),
      campaignArrows: fc([
        arrow('offensive', 'crown', 'Burgoyne descends the Champlain–Hudson corridor', [[-73.25, 45.3], [-73.39, 43.84], [-73.58, 43.3], [-73.64, 43.0]]),
        arrow('offensive', 'crown', 'St. Leger from Oswego (turned back at Fort Stanwix)', [[-76.5, 43.45], [-75.9, 43.3], [-75.45, 43.21]]),
        arrow('amphibious', 'crown', 'Howe sails to the Head of Elk', [[-74.0, 40.4], [-74.6, 38.6], [-76.0, 38.9], [-75.9, 39.55]]),
        arrow('offensive', 'crown', 'Brandywine to Philadelphia', [[-75.9, 39.55], [-75.6, 39.87], [-75.16, 39.95]]),
      ]),
      keyBattles: [
        battle('Battles of Saratoga', -73.637, 42.999, '19 Sep & 7 Oct 1777', '1777-10-07', 'At Bemis Heights Arnold, without orders, leads the charge that breaks the British line; Daniel Morgan’s riflemen pick off General Fraser. Ten days later Burgoyne surrenders 5,800 men.'),
        battle('Battle of Brandywine', -75.59, 39.88, '11 Sep 1777', '1777-09-11', 'Howe repeats his Long Island flanking march and drives Washington from Chadds Ford. The young Lafayette is wounded in his first battle.'),
        battle('Battle of Germantown', -75.18, 40.04, '4 Oct 1777', '1777-10-04', 'Washington’s dawn attack nearly succeeds before fog and confusion turn it into a repulse.'),
        battle('Valley Forge', -75.45, 40.1, '19 Dec 1777', '1777-12-19', 'The army marches into winter quarters on the Schuylkill. Some 2,000 die of disease, but Steuben’s drill turns the survivors into a professional force.'),
      ],
    },
    {
      phaseId: 'may-1780',
      dateLabel: 'May 1780',
      isoDate: '1780-05-12',
      title: 'The British Southern Strategy & the Fall of Charleston',
      badge: 'Fall of Charleston',
      strategicSummary:
        'Stalemated in the north and now at war with France (1778) and Spain (1779), Britain turns south, counting on Loyalist support. Savannah falls in December 1778, and a Franco-American attempt to retake it fails. Clinton sails from New York with 8,500 men and besieges Charleston; on 12 May 1780 General Lincoln surrenders the city and 5,000 men, the greatest American defeat of the war. Along the Gulf, Spain’s Bernardo de Gálvez takes Baton Rouge and Mobile from the British.',
      commanders: [
        { faction: 'continental', names: ['Benjamin Lincoln', 'Bernardo de Gálvez', 'Comte d’Estaing', 'George Washington'] },
        { faction: 'crown', names: ['Henry Clinton', 'Charles Cornwallis', 'Banastre Tarleton', 'Augustine Prévost'] },
      ],
      turningPointBattle: 'Siege of Charleston',
      focus: { center: [-81.5, 32.5], zoom: 5.4 },
      zones: fc([
        zone('continental', 'core', 'The United States', COLONIES),
        zone('crown', 'occupied', 'British-occupied New York City', NEW_YORK_CITY),
        zone('crown', 'occupied', 'Royal Georgia: Savannah to Augusta', GEORGIA_ROYAL),
        zone('crown', 'occupied', 'Charleston & the Carolina lowcountry', LOWCOUNTRY),
        crownNorth(),
        zone('crown', 'core', 'British East Florida', EAST_FLORIDA),
        zone('contested', 'contested', 'West Florida: Gálvez’s Gulf Coast campaign', WEST_FLORIDA),
        zone('continental', 'core', 'Spanish Louisiana (at war with Britain from 1779)', LOUISIANA),
      ]),
      frontlines: fc([front('Lowcountry frontier after Charleston', [[-81.9, 33.55], [-81.4, 32.5], [-80.6, 33.3], [-79.4, 33.8]])]),
      campaignArrows: fc([
        arrow('amphibious', 'crown', 'Clinton’s expedition from New York, Dec 1779', [[-74.0, 40.4], [-75.5, 36.5], [-78.5, 32.8], [-80.1, 32.65]]),
        arrow('amphibious', 'crown', 'Capture of Savannah, Dec 1778', [[-79.0, 31.4], [-80.6, 31.9], [-81.09, 32.08]]),
        arrow('offensive', 'continental', 'Gálvez takes Baton Rouge, Sep 1779', [[-90.07, 29.95], [-90.9, 30.2], [-91.19, 30.45]]),
        arrow('amphibious', 'continental', 'Gálvez to Mobile, Mar 1780', [[-90.07, 29.95], [-89.0, 30.0], [-88.04, 30.69]]),
        arrow('offensive', 'crown', 'Tarleton’s raid to the Waxhaws', [[-80.6, 33.3], [-80.7, 34.3], [-80.7, 34.9]]),
      ]),
      keyBattles: [
        battle('Siege of Charleston', -79.93, 32.78, '29 Mar – 12 May 1780', '1780-05-12', 'British siege lines creep up the Charleston neck while the Royal Navy runs past Fort Moultrie. With the city under bombardment, Lincoln surrenders the entire Southern Continental army.'),
        battle('Siege of Savannah', -81.1, 32.07, '9 Oct 1779', '1779-10-09', 'French and American troops assault the Spring Hill redoubt and are thrown back with heavy losses; Casimir Pulaski is mortally wounded.'),
        battle('Capture of Mobile', -88.04, 30.69, '14 Mar 1780', '1780-03-14', 'After a short siege of Fort Charlotte, the British garrison surrenders to Gálvez, opening the road to Pensacola.'),
        battle('Battle of Waxhaws', -80.7, 34.9, '29 May 1780', '1780-05-29', 'Tarleton’s legion cuts down Buford’s Virginians as they try to surrender; “Tarleton’s quarter” becomes a Patriot rallying cry.'),
      ],
    },
    {
      phaseId: 'oct-1781',
      dateLabel: 'Oct 1781',
      isoDate: '1781-10-19',
      title: 'The Battle of the Chesapeake & the Siege of Yorktown',
      badge: 'Chesapeake & Yorktown',
      strategicSummary:
        'After Cowpens and Guilford Courthouse, Cornwallis marches into Virginia and fortifies Yorktown to await the Royal Navy. Washington and Rochambeau slip away from New York and march 450 miles south, while de Grasse brings the French West Indies fleet to the Chesapeake. On 5 September de Grasse beats off Admiral Graves at the Battle of the Chesapeake, sealing Cornwallis in. After a three-week siege he surrenders 8,000 men on 19 October 1781. In Britain, Lord North cries “Oh God, it is all over!”',
      commanders: [
        { faction: 'continental', names: ['George Washington', 'Comte de Rochambeau', 'Comte de Grasse', 'Marquis de Lafayette', 'Nathanael Greene'] },
        { faction: 'crown', names: ['Charles Cornwallis', 'Henry Clinton', 'Thomas Graves', 'Banastre Tarleton'] },
      ],
      turningPointBattle: 'Siege of Yorktown',
      focus: { center: [-76.4, 37.4], zoom: 6.0 },
      zones: fc([
        zone('continental', 'core', 'The United States', COLONIES),
        zone('crown', 'occupied', 'British-occupied New York City', NEW_YORK_CITY),
        zone('crown', 'occupied', 'Charleston, Savannah & Wilmington', LOWCOUNTRY, [[-81.4, 30.7], [-80.85, 32.05], [-81.4, 32.3], [-81.7, 31.2]], [[-78.1, 34.1], [-77.8, 34.1], [-77.8, 34.4], [-78.1, 34.4]]),
        zone('contested', 'contested', 'Cornwallis besieged at Yorktown & Gloucester', [[-76.75, 37.15], [-76.35, 37.15], [-76.35, 37.35], [-76.75, 37.35]]),
        crownNorth(),
        zone('crown', 'core', 'British East Florida', EAST_FLORIDA),
        zone('continental', 'core', 'Spanish Louisiana & West Florida (Pensacola falls 10 May)', LOUISIANA, WEST_FLORIDA),
      ]),
      frontlines: fc([front('Allied siege parallels before Yorktown', [[-76.535, 37.225], [-76.52, 37.232], [-76.505, 37.235], [-76.495, 37.228]])]),
      campaignArrows: fc([
        arrow('naval-blockade', 'continental', 'De Grasse closes the Chesapeake', [[-61.0, 16.0], [-68.0, 24.0], [-74.0, 33.0], [-75.9, 36.95]]),
        arrow('retreat', 'crown', 'Graves returns to New York', [[-75.6, 36.9], [-74.6, 38.5], [-74.0, 40.4]]),
        arrow('offensive', 'continental', 'Washington & Rochambeau march to Virginia', [[-73.85, 41.05], [-74.66, 40.35], [-75.16, 39.95], [-76.0, 39.55], [-76.55, 37.3]]),
        arrow('offensive', 'crown', 'Cornwallis marches into Virginia', [[-79.84, 36.13], [-77.95, 34.25], [-77.4, 36.5], [-76.51, 37.24]]),
      ]),
      keyBattles: [
        battle('Battle of the Chesapeake', -75.7, 36.9, '5 Sep 1781', '1781-09-05', 'Off the Virginia Capes, de Grasse’s 24 ships of the line fight Graves’ 19 to a standstill. The British fleet withdraws to New York and Cornwallis is cut off by sea.'),
        battle('Siege of Yorktown', -76.5097, 37.2388, '28 Sep – 19 Oct 1781', '1781-10-19', 'Hamilton’s light infantry and French grenadiers storm Redoubts 9 and 10 by night. Two days later, to the tune said to be “The World Turned Upside Down”, the British army marches out to surrender.'),
        battle('Battle of Cowpens', -81.82, 35.14, '17 Jan 1781', '1781-01-17', 'Daniel Morgan’s double envelopment destroys Tarleton’s legion in under an hour.'),
        battle('Siege of Pensacola', -87.21, 30.42, '9 Mar – 10 May 1781', '1781-05-10', 'A Spanish shell detonates the Queen’s Redoubt magazine, and the British capital of West Florida surrenders to Gálvez.'),
      ],
    },
    {
      phaseId: 'sep-1783',
      dateLabel: 'Sep 1783',
      isoDate: '1783-09-03',
      title: 'The Treaty of Paris & Sovereign Boundaries',
      badge: 'Treaty of Paris',
      strategicSummary:
        'In the Treaty of Paris, signed on 3 September 1783, Britain recognises the independence of the United States, with a western boundary on the Mississippi, the Great Lakes to the north, and the 31st parallel to the south. East and West Florida return to Spain. On 25 November the last British troops leave New York, taking thousands of Loyalists with them to Nova Scotia and beyond; on 4 December Washington bids farewell to his officers at Fraunces Tavern.',
      commanders: [
        { faction: 'continental', names: ['Benjamin Franklin', 'John Adams', 'John Jay', 'George Washington'] },
        { faction: 'crown', names: ['David Hartley', 'Lord Shelburne', 'Guy Carleton'] },
      ],
      turningPointBattle: 'Siege of Yorktown (decisive), confirmed at Paris',
      focus: { center: [-80.0, 40.0], zoom: 3.8 },
      zones: fc([
        zone('continental', 'core', 'United States, Treaty of Paris bounds', USA_1783),
        zone('crown', 'occupied', 'New York City (evacuated 25 Nov)', NEW_YORK_CITY),
        zone('crown', 'core', 'British North America', CANADA_1783),
        zone('neutral', 'core', 'Spanish East & West Florida (returned by Britain)', FLORIDAS),
        zone('neutral', 'core', 'Spanish Louisiana', LOUISIANA),
      ]),
      frontlines: fc([front('Boundary agreed at Paris, 3 September 1783', TREATY_LINE)]),
      campaignArrows: fc([
        arrow('retreat', 'crown', 'Evacuation Day: Loyalists sail for Nova Scotia', [[-74.02, 40.68], [-71.0, 40.8], [-66.0, 43.3], [-63.57, 44.65]]),
        arrow('retreat', 'crown', 'Charleston evacuated, December 1782', [[-79.93, 32.75], [-79.5, 31.0], [-81.0, 29.95]]),
      ]),
      keyBattles: [
        battle('Treaty of Paris', 2.333, 48.856, '3 Sep 1783', '1783-09-03', 'Franklin, Adams and Jay sign for the United States, and David Hartley for Britain, at the Hôtel d’York on the rue Jacob. Congress ratifies it on 14 January 1784.'),
        battle('Evacuation Day, New York', -74.01, 40.7, '25 Nov 1783', '1783-11-25', 'The last British troops embark from the Battery; a sailor climbs the greased flagpole to replace the Union Jack with the Stars and Stripes.'),
        battle('Fraunces Tavern farewell', -74.0113, 40.7034, '4 Dec 1783', '1783-12-04', 'Washington takes leave of his officers: “With a heart full of love and gratitude, I now take leave of you.”'),
      ],
    },
  ],
}
