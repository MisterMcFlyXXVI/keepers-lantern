import { arrow, battle, corridor, fc, front, zone, type Campaign, type LonLat } from './wartimeGeo'

/**
 * The American Civil War, 1861–1865, in five phases. Zones of Union occupation
 * after the West Point Atlas of the Civil War and the Official Records atlas;
 * coasts from Natural Earth.
 */

/** The eleven Confederate states, with Virginia still including the western counties. */
const CONFEDERACY: LonLat[] = [[-77.0, 38.95], [-77.5, 39.3], [-78.3, 39.6], [-79.5, 39.7], [-80.52, 39.72], [-80.52, 40.64], [-80.6, 40.6], [-81.7, 39.2], [-82.6, 38.4], [-82.6, 37.5], [-83.7, 36.6], [-89.5, 36.5], [-90.2, 36.0], [-90.2, 36.5], [-94.6, 36.5], [-94.5, 33.6], [-96.0, 33.8], [-100.0, 34.5], [-100.0, 36.5], [-103.0, 36.5], [-103.0, 32.0], [-106.6, 32.0], [-106.5, 31.8], [-104.5, 29.6], [-103.0, 29.0], [-101.4, 29.8], [-99.5, 27.5], [-97.4, 25.9], [-97.2, 27.6], [-94.7, 29.3], [-93.8, 29.7], [-89.0, 29.0], [-88.0, 30.6], [-84.5, 29.8], [-82.8, 27.6], [-81.8, 24.5], [-80.1, 25.4], [-80.5, 28.5], [-81.4, 30.7], [-80.0, 32.5], [-75.5, 35.2], [-76.0, 36.9], [-76.2, 37.9]]
/** The loyal states east of the plains, with the border states. */
const UNION: LonLat[] = [[-67.0, 44.8], [-67.8, 47.0], [-69.2, 47.4], [-70.0, 46.0], [-71.5, 45.0], [-74.7, 45.0], [-76.3, 43.6], [-79.0, 43.3], [-79.8, 42.25], [-83.0, 41.8], [-82.5, 43.0], [-84.0, 46.0], [-88.0, 48.0], [-95.15, 49.35], [-97.2, 49.0], [-97.0, 45.9], [-96.5, 43.5], [-96.5, 42.5], [-95.8, 40.0], [-102.0, 40.0], [-102.0, 37.0], [-94.6, 37.0], [-94.6, 36.5], [-89.5, 36.5], [-83.7, 36.6], [-82.6, 37.5], [-82.6, 38.4], [-81.7, 39.2], [-80.6, 40.6], [-80.52, 40.64], [-80.52, 39.72], [-79.5, 39.7], [-78.3, 39.6], [-77.5, 39.3], [-77.0, 38.95], [-76.2, 37.9], [-75.2, 38.0], [-75.0, 38.4], [-73.8, 40.3], [-70.0, 41.2], [-69.8, 43.6]]
const KENTUCKY: LonLat[] = [[-89.5, 36.5], [-83.7, 36.6], [-82.6, 37.5], [-82.6, 38.4], [-84.8, 39.1], [-86.0, 37.9], [-88.0, 37.8], [-89.1, 37.0]]
const MISSOURI: LonLat[] = [[-95.8, 40.6], [-91.4, 40.4], [-90.2, 38.6], [-89.1, 37.0], [-89.6, 36.0], [-90.4, 36.0], [-90.2, 36.5], [-94.6, 36.5], [-94.6, 39.1]]
const WEST_VIRGINIA: LonLat[] = [[-80.52, 39.72], [-80.52, 40.64], [-80.6, 40.6], [-81.7, 39.2], [-82.6, 38.4], [-82.6, 37.5], [-81.7, 37.2], [-80.3, 37.5], [-79.5, 38.4], [-77.8, 39.3], [-78.3, 39.6], [-79.5, 39.7]]
const FORT_MONROE: LonLat[] = [[-76.35, 36.95], [-76.25, 36.95], [-76.25, 37.05], [-76.35, 37.05]]
const COASTAL_NC_NORFOLK: LonLat[] = [[-76.8, 34.7], [-75.5, 35.2], [-75.6, 36.5], [-76.6, 36.95], [-77.1, 35.2]]
const PORT_ROYAL: LonLat[] = [[-80.9, 32.1], [-80.5, 32.1], [-80.5, 32.5], [-80.9, 32.5]]
const NEW_ORLEANS: LonLat[] = [[-91.2, 29.2], [-89.0, 29.0], [-89.6, 30.2], [-91.2, 30.5]]
const WEST_TENNESSEE_1862: LonLat[] = [[-89.5, 36.5], [-86.5, 36.6], [-86.0, 35.5], [-88.2, 34.9], [-90.3, 35.0]]
const TENNESSEE_1863: LonLat[] = [[-89.5, 36.5], [-85.3, 36.6], [-85.6, 35.2], [-87.0, 35.0], [-88.2, 34.9], [-90.3, 35.0]]
const ARKANSAS_NORTH: LonLat[] = [[-94.6, 36.5], [-90.2, 36.5], [-90.6, 34.5], [-92.5, 35.0], [-94.4, 35.4]]
const MISSISSIPPI: LonLat[] = [[-90.05, 35.15], [-90.6, 34.53], [-91.2, 33.4], [-90.9, 32.35], [-91.4, 31.55], [-91.5, 31.0], [-91.2, 30.45], [-90.07, 29.95], [-89.4, 29.2]]
const UNION_OCCUPIED_1864: LonLat[] = [[-89.5, 36.5], [-83.7, 36.6], [-82.0, 36.6], [-82.3, 35.3], [-84.3, 34.9], [-84.39, 33.75], [-85.1, 33.4], [-85.6, 34.0], [-87.5, 34.7], [-88.2, 34.9], [-90.3, 35.0]]
const ARKANSAS_1864: LonLat[] = [[-94.6, 36.5], [-90.2, 36.5], [-91.0, 34.0], [-92.5, 34.5], [-94.4, 35.4]]
const TRANS_MISSISSIPPI: LonLat[] = [[-94.4, 35.4], [-92.0, 34.5], [-91.6, 33.0], [-91.9, 31.0], [-92.0, 29.6], [-93.8, 29.7], [-94.7, 29.3], [-97.2, 27.6], [-97.4, 25.9], [-99.5, 27.5], [-101.4, 29.8], [-103.0, 29.0], [-104.5, 29.6], [-106.5, 31.8], [-106.6, 32.0], [-103.0, 32.0], [-103.0, 36.5], [-100.0, 36.5], [-100.0, 34.5], [-96.0, 33.8], [-94.5, 33.6]]
const CONFEDERATE_EAST_1865: LonLat[] = [[-82.0, 36.6], [-77.8, 36.55], [-78.0, 35.0], [-79.0, 33.8], [-81.0, 33.5], [-83.5, 32.0], [-85.0, 31.0], [-88.0, 30.7], [-89.5, 31.5], [-90.8, 33.0], [-88.2, 34.9], [-85.6, 34.5], [-84.3, 34.9]]

const blockade = (label = 'Anaconda Plan: Atlantic Blockading Squadrons') => [
  arrow('naval-blockade', 'union', label, [[-74.0, 39.8], [-75.0, 36.0], [-78.5, 33.0], [-80.8, 31.0]]),
  arrow('naval-blockade', 'union', 'Gulf Blockading Squadron', [[-82.0, 24.3], [-86.0, 28.5], [-89.0, 28.7], [-94.5, 28.8]]),
]

export const CIVIL_WAR: Campaign = {
  id: 'civil-war',
  title: 'American Civil War',
  short: 'Civil War',
  span: '1861–1865',
  sides: [
    { faction: 'union', label: 'Union' },
    { faction: 'confederacy', label: 'Confederacy' },
  ],
  palette: { union: '#2F4F8F', confederacy: '#80575B', neutral: '#8E8A7E', contested: '#C9A13B' },
  labels: { neutral: 'Neutral', contested: 'Contested' },
  sources: 'Zones after the West Point Atlas of the Civil War and the Official Records atlas; coasts from Natural Earth.',
  phases: [
    {
      phaseId: 'apr-1861',
      dateLabel: 'Apr 1861',
      isoDate: '1861-04-12',
      title: 'Secession, Fort Sumter & the Early Blockade',
      badge: 'Fort Sumter',
      strategicSummary:
        'Seven Deep South states secede after Lincoln’s election and form the Confederate States of America. At 4:30 a.m. on 12 April 1861 Confederate batteries open fire on Fort Sumter in Charleston harbour; it surrenders the next day. Lincoln calls for 75,000 volunteers and proclaims a blockade of the Southern coast; Virginia, Arkansas, North Carolina and Tennessee secede in turn. Kentucky declares itself neutral and Missouri is torn between both sides. In July the first great battle, at Bull Run, ends in a Union rout.',
      commanders: [
        { faction: 'union', names: ['Abraham Lincoln', 'Winfield Scott', 'Irvin McDowell', 'Robert Anderson'] },
        { faction: 'confederacy', names: ['Jefferson Davis', 'P. G. T. Beauregard', 'Joseph E. Johnston', 'Thomas J. Jackson'] },
      ],
      turningPointBattle: 'First Battle of Bull Run',
      focus: { center: [-82.0, 35.0], zoom: 3.8 },
      zones: fc([
        zone('confederacy', 'core', 'Confederate States (eleven by June 1861)', CONFEDERACY),
        zone('union', 'core', 'The Union', UNION),
        zone('neutral', 'contested', 'Kentucky (declared neutral)', KENTUCKY),
        zone('contested', 'contested', 'Missouri: a state at war with itself', MISSOURI),
        zone('union', 'occupied', 'Fort Monroe (held by the Union)', FORT_MONROE),
        zone('contested', 'contested', 'Fort Sumter', [[-79.9, 32.73], [-79.85, 32.73], [-79.85, 32.77], [-79.9, 32.77]]),
      ]),
      frontlines: fc([
        front('The Potomac line', [[-76.3, 38.0], [-77.0, 38.4], [-77.2, 38.75], [-77.5, 39.3], [-78.3, 39.6], [-79.5, 39.7]]),
        front('The Ohio River line', [[-80.6, 40.6], [-81.7, 39.2], [-82.6, 38.4], [-84.8, 39.1], [-86.0, 37.9], [-88.0, 37.8], [-89.1, 37.0]]),
      ]),
      campaignArrows: fc([
        ...blockade('Lincoln’s blockade proclamation, 19 April'),
        arrow('offensive', 'union', 'McDowell marches on Manassas (repulsed)', [[-77.05, 38.85], [-77.3, 38.83], [-77.5, 38.81]]),
      ]),
      keyBattles: [
        battle('Fort Sumter', -79.8744, 32.7523, '12–13 Apr 1861', '1861-04-12', 'Beauregard’s batteries fire some 3,000 shells into the unfinished fort. Major Anderson’s garrison surrenders after 34 hours; no one is killed in the bombardment.'),
        battle('First Battle of Bull Run', -77.5214, 38.8126, '21 Jul 1861', '1861-07-21', 'Spectators ride out from Washington to watch. Jackson’s brigade stands “like a stone wall” on Henry Hill, Confederate reinforcements arrive by rail, and the Union army breaks.'),
        battle('Battle of Wilson’s Creek', -93.42, 37.1, '10 Aug 1861', '1861-08-10', 'The first major battle west of the Mississippi: Nathaniel Lyon is killed and southwestern Missouri left to the secessionists.'),
      ],
    },
    {
      phaseId: 'sep-1862',
      dateLabel: 'Sep 1862',
      isoDate: '1862-09-17',
      title: 'Antietam, Shiloh & the Anaconda Naval Blockade',
      badge: 'Antietam',
      strategicSummary:
        'In the west, Grant takes Forts Henry and Donelson in February 1862 and survives the surprise attack at Shiloh in April; Memphis and Corinth fall, and Farragut captures New Orleans. The blockade tightens around the coast. In the east, McClellan’s Peninsula Campaign is turned back by Robert E. Lee, who wins at Second Bull Run and invades Maryland. At Antietam on 17 September, the bloodiest single day in American history, Lee is stopped. Five days later Lincoln issues the preliminary Emancipation Proclamation.',
      commanders: [
        { faction: 'union', names: ['George McClellan', 'Ulysses S. Grant', 'David Farragut', 'Don Carlos Buell'] },
        { faction: 'confederacy', names: ['Robert E. Lee', 'Thomas “Stonewall” Jackson', 'Albert Sidney Johnston', 'Braxton Bragg'] },
      ],
      turningPointBattle: 'Battle of Antietam',
      focus: { center: [-83.0, 36.0], zoom: 4.2 },
      zones: fc([
        zone('confederacy', 'core', 'Confederate States', CONFEDERACY),
        zone('union', 'core', 'The Union', UNION),
        zone('union', 'occupied', 'Union-held West Virginia', WEST_VIRGINIA),
        zone('union', 'occupied', 'Union-occupied West & Middle Tennessee', WEST_TENNESSEE_1862),
        zone('union', 'occupied', 'Union-occupied New Orleans', NEW_ORLEANS),
        zone('union', 'occupied', 'Coastal enclaves: Norfolk, the Carolina Sounds, Port Royal', COASTAL_NC_NORFOLK, PORT_ROYAL),
        zone('contested', 'contested', 'Kentucky: Bragg’s invasion', KENTUCKY),
        zone('contested', 'contested', 'Lee’s Maryland Campaign', [[-78.0, 39.25], [-77.3, 39.25], [-77.3, 39.65], [-78.0, 39.65]]),
      ]),
      frontlines: fc([
        front('The Potomac line', [[-76.3, 38.0], [-77.0, 38.4], [-77.2, 38.75], [-77.5, 39.3], [-78.3, 39.6]]),
        front('Western front: Corinth to the Cumberland Gap', [[-90.3, 35.0], [-88.5, 34.9], [-87.0, 35.0], [-86.0, 35.5], [-85.3, 36.0], [-84.5, 37.0], [-83.7, 37.6]]),
      ]),
      campaignArrows: fc([
        ...blockade(),
        arrow('amphibious', 'union', 'Farragut runs the forts to New Orleans, 24 Apr', [[-89.0, 28.9], [-89.4, 29.4], [-89.95, 29.85]]),
        arrow('offensive', 'union', 'Grant up the Tennessee & Cumberland', [[-88.6, 37.08], [-88.05, 36.47], [-87.86, 36.49], [-88.32, 35.15]]),
        arrow('offensive', 'confederacy', 'Lee crosses into Maryland', [[-77.5, 38.8], [-77.45, 39.1], [-77.41, 39.41], [-77.74, 39.46]]),
        arrow('retreat', 'confederacy', 'Lee recrosses the Potomac', [[-77.75, 39.48], [-77.8, 39.43], [-78.0, 39.2]]),
        arrow('offensive', 'confederacy', 'Bragg’s invasion of Kentucky', [[-85.31, 35.05], [-85.5, 36.5], [-84.95, 37.67]]),
      ]),
      keyBattles: [
        battle('Battle of Antietam', -77.7445, 39.4735, '17 Sep 1862', '1862-09-17', 'In the Cornfield, at the Sunken Road (“Bloody Lane”) and at Burnside’s Bridge, some 23,000 men fall in twelve hours. Lee withdraws to Virginia, and Lincoln has the victory he needs to announce emancipation.'),
        battle('Battle of Shiloh', -88.3436, 35.1511, '6–7 Apr 1862', '1862-04-06', 'Albert Sidney Johnston surprises Grant’s camps at Pittsburg Landing and is killed in the attack. Reinforced overnight, Grant drives the Confederates back on the second day.'),
        battle('Capture of New Orleans', -90.07, 29.95, '29 Apr 1862', '1862-04-29', 'After Farragut’s fleet runs past Forts Jackson and St. Philip, the South’s largest city and port surrenders without a fight.'),
        battle('Second Battle of Bull Run', -77.52, 38.81, '28–30 Aug 1862', '1862-08-29', 'Longstreet’s 25,000 men smash into the flank of Pope’s army, which is pinned against Jackson on the old battlefield.'),
      ],
    },
    {
      phaseId: 'jul-1863',
      dateLabel: 'Jul 1863',
      isoDate: '1863-07-04',
      title: 'Gettysburg & the Fall of Vicksburg: Union Control of the Mississippi',
      badge: 'Gettysburg & Vicksburg',
      strategicSummary:
        'Fresh from victory at Chancellorsville, Lee invades Pennsylvania. For three days at Gettysburg his army attacks Meade’s line on Cemetery Ridge, ending in the failure of Pickett’s Charge on 3 July. The next day, after a 47-day siege, Pemberton surrenders Vicksburg to Grant; Port Hudson follows on 9 July, and the Mississippi “flows unvexed to the sea”, splitting the Confederacy in two. West Virginia has become a state.',
      commanders: [
        { faction: 'union', names: ['George Meade', 'Ulysses S. Grant', 'William T. Sherman', 'Nathaniel Banks', 'William Rosecrans'] },
        { faction: 'confederacy', names: ['Robert E. Lee', 'James Longstreet', 'John C. Pemberton', 'Braxton Bragg'] },
      ],
      turningPointBattle: 'Battle of Gettysburg',
      focus: { center: [-84.0, 35.5], zoom: 4.0 },
      zones: fc([
        zone('confederacy', 'core', 'Confederate States', CONFEDERACY),
        zone('union', 'core', 'The Union, with West Virginia (a state from 20 June)', UNION, WEST_VIRGINIA),
        zone('union', 'occupied', 'Union control of the Mississippi', corridor(MISSISSIPPI, 0.45), NEW_ORLEANS),
        zone('union', 'occupied', 'Union-occupied Tennessee', TENNESSEE_1863),
        zone('union', 'occupied', 'Union-held northern Arkansas', ARKANSAS_NORTH),
        zone('union', 'occupied', 'Coastal enclaves', COASTAL_NC_NORFOLK, PORT_ROYAL),
        zone('contested', 'contested', 'Lee’s invasion of Pennsylvania', [[-77.6, 39.6], [-76.8, 39.6], [-76.8, 40.1], [-77.6, 40.1]]),
      ]),
      frontlines: fc([
        front('The Rappahannock–Rapidan line', [[-76.5, 37.7], [-77.4, 38.3], [-77.8, 38.5], [-78.2, 38.6], [-78.8, 38.9]]),
        front('Tennessee front after Tullahoma', [[-88.2, 34.9], [-87.0, 35.0], [-86.0, 35.1], [-85.6, 35.2], [-85.3, 35.6], [-84.5, 36.6]]),
      ]),
      campaignArrows: fc([
        ...blockade(),
        arrow('offensive', 'union', 'Grant crosses at Bruinsburg and swings east', [[-91.1, 32.6], [-91.2, 32.0], [-91.0, 31.95], [-90.6, 32.2], [-90.18, 32.3], [-90.6, 32.33], [-90.88, 32.35]]),
        arrow('offensive', 'confederacy', 'Lee’s march into Pennsylvania', [[-77.8, 38.6], [-78.2, 39.2], [-77.7, 39.65], [-77.23, 39.83]]),
        arrow('retreat', 'confederacy', 'Lee’s retreat to Williamsport', [[-77.25, 39.82], [-77.77, 39.6], [-78.0, 39.2]]),
        arrow('offensive', 'union', 'Banks besieges Port Hudson', [[-91.19, 30.45], [-91.28, 30.69]]),
      ]),
      keyBattles: [
        battle('Battle of Gettysburg', -77.2311, 39.8117, '1–3 Jul 1863', '1863-07-03', 'On the third afternoon 12,500 Confederates cross a mile of open ground toward the copse of trees on Cemetery Ridge. Barely half return. Lee tells the survivors, “It is all my fault.”'),
        battle('Siege of Vicksburg', -90.8779, 32.3526, '18 May – 4 Jul 1863', '1863-07-04', 'Starving soldiers and townspeople, sheltering in caves from the bombardment, hold out for 47 days. Pemberton surrenders 29,000 men on Independence Day.'),
        battle('Battle of Chancellorsville', -77.63, 38.31, '30 Apr – 6 May 1863', '1863-05-02', 'Lee divides his outnumbered army and sends Jackson round Hooker’s flank, his greatest victory; Jackson is mortally wounded by his own pickets.'),
        battle('Siege of Port Hudson', -91.28, 30.69, '22 May – 9 Jul 1863', '1863-07-09', 'The last Confederate stronghold on the Mississippi surrenders when the news of Vicksburg arrives.'),
      ],
    },
    {
      phaseId: 'nov-1864',
      dateLabel: 'Nov 1864',
      isoDate: '1864-11-15',
      title: 'The Atlanta Campaign & Sherman’s March to the Sea',
      badge: 'March to the Sea',
      strategicSummary:
        'Grant, now general-in-chief, presses Lee from the Wilderness to the trenches of Petersburg, while Sherman drives from Chattanooga on Atlanta. Atlanta falls on 2 September 1864, Farragut damns the torpedoes at Mobile Bay, and Sheridan lays waste the Shenandoah Valley; Lincoln is re-elected. On 15 November Sherman burns Atlanta’s war industry and sets out with 62,000 men for Savannah, cutting a swath sixty miles wide through Georgia. Hood’s counter-invasion of Tennessee is destroyed at Franklin and Nashville.',
      commanders: [
        { faction: 'union', names: ['Ulysses S. Grant', 'William T. Sherman', 'Philip Sheridan', 'George Thomas', 'David Farragut'] },
        { faction: 'confederacy', names: ['Robert E. Lee', 'John Bell Hood', 'Joseph E. Johnston', 'Jubal Early'] },
      ],
      turningPointBattle: 'Fall of Atlanta',
      focus: { center: [-82.5, 34.0], zoom: 4.6 },
      zones: fc([
        zone('confederacy', 'core', 'Confederate States', CONFEDERACY),
        zone('union', 'core', 'The Union', UNION, WEST_VIRGINIA),
        zone('union', 'occupied', 'Union-occupied Tennessee, north Georgia & Alabama', UNION_OCCUPIED_1864),
        zone('union', 'occupied', 'The Mississippi, Louisiana & Arkansas', corridor(MISSISSIPPI, 0.45), NEW_ORLEANS, ARKANSAS_1864),
        zone('union', 'occupied', 'Coastal enclaves', COASTAL_NC_NORFOLK, PORT_ROYAL),
        zone('contested', 'contested', 'Sherman’s sixty-mile swath', corridor([[-84.39, 33.75], [-83.9, 33.5], [-83.23, 33.08], [-82.4, 32.8], [-81.1, 32.08]], 0.45)),
        zone('contested', 'contested', 'Siege of Petersburg & Richmond', [[-77.6, 37.1], [-77.2, 37.1], [-77.2, 37.6], [-77.6, 37.6]]),
      ]),
      frontlines: fc([front('Richmond–Petersburg siege lines', [[-77.45, 37.55], [-77.32, 37.42], [-77.4, 37.25], [-77.45, 37.15]])]),
      campaignArrows: fc([
        ...blockade('The blockade closes the last ports'),
        arrow('offensive', 'union', 'Sherman’s March to the Sea', [[-84.39, 33.75], [-83.23, 33.08], [-81.94, 32.8], [-81.09, 32.08]]),
        arrow('offensive', 'union', 'The Atlanta campaign, May–September', [[-85.31, 35.05], [-84.95, 34.77], [-84.58, 33.98], [-84.39, 33.78]]),
        arrow('offensive', 'confederacy', 'Hood’s Tennessee campaign', [[-84.6, 33.9], [-85.8, 34.5], [-87.7, 34.8], [-86.87, 35.92], [-86.78, 36.16]]),
        arrow('offensive', 'union', 'Grant’s Overland Campaign to Petersburg', [[-77.75, 38.31], [-77.6, 38.2], [-77.3, 37.6], [-77.4, 37.25]]),
        arrow('amphibious', 'union', 'Farragut into Mobile Bay', [[-88.1, 29.9], [-88.03, 30.23], [-88.0, 30.5]]),
      ]),
      keyBattles: [
        battle('Battle of Atlanta', -84.39, 33.75, '22 Jul 1864', '1864-07-22', 'Hood’s flank attack kills General McPherson but fails to break Sherman’s grip; after the railways are cut, Atlanta is evacuated on 1 September.'),
        battle('Battle of Mobile Bay', -88.03, 30.23, '5 Aug 1864', '1864-08-05', 'When the monitor Tecumseh sinks on a mine, Farragut, lashed to the rigging of Hartford, orders his fleet through: “Damn the torpedoes! Full speed ahead!”'),
        battle('Battle of Franklin', -86.87, 35.92, '30 Nov 1864', '1864-11-30', 'Hood hurls the Army of Tennessee across two miles of open ground; six Confederate generals are killed in five hours.'),
        battle('Capture of Savannah', -81.09, 32.08, '21 Dec 1864', '1864-12-21', 'Sherman telegraphs Lincoln, offering him the city “as a Christmas gift”.'),
      ],
    },
    {
      phaseId: 'apr-1865',
      dateLabel: 'Apr 1865',
      isoDate: '1865-04-09',
      title: 'Fall of Richmond, Appomattox & Reunification',
      badge: 'Appomattox',
      strategicSummary:
        'Sherman turns north through the Carolinas. On 1 April 1865 Sheridan breaks Lee’s right at Five Forks; the Petersburg lines collapse and Richmond is evacuated and burned on 2–3 April. Lee retreats west, is cut off at Sailor’s Creek and again near Appomattox Court House, and surrenders the Army of Northern Virginia to Grant on 9 April. Lincoln is assassinated five days later. Johnston surrenders in North Carolina on 26 April, and the last Confederate forces west of the Mississippi lay down their arms in May and June.',
      commanders: [
        { faction: 'union', names: ['Ulysses S. Grant', 'William T. Sherman', 'Philip Sheridan', 'George Meade', 'Joshua Chamberlain'] },
        { faction: 'confederacy', names: ['Robert E. Lee', 'Joseph E. Johnston', 'John B. Gordon', 'Edmund Kirby Smith'] },
      ],
      turningPointBattle: 'Battle of Five Forks',
      focus: { center: [-78.3, 37.3], zoom: 6.4 },
      zones: fc([
        zone('union', 'core', 'The Union', UNION, WEST_VIRGINIA),
        zone('union', 'occupied', 'Union-occupied South', UNION_OCCUPIED_1864, corridor(MISSISSIPPI, 0.45), NEW_ORLEANS, ARKANSAS_1864, COASTAL_NC_NORFOLK),
        zone('contested', 'contested', 'The collapsing Confederate East', CONFEDERATE_EAST_1865),
        zone('confederacy', 'core', 'Trans-Mississippi Confederacy (surrenders 2 June)', TRANS_MISSISSIPPI),
      ]),
      frontlines: fc([front('Last lines at Appomattox Court House', [[-78.86, 37.36], [-78.82, 37.375], [-78.78, 37.385]])]),
      campaignArrows: fc([
        arrow('offensive', 'union', 'Union troops enter Richmond, 3 Apr', [[-77.4, 37.25], [-77.42, 37.4], [-77.436, 37.535]]),
        arrow('retreat', 'confederacy', 'Lee’s retreat west from Petersburg', [[-77.4, 37.23], [-77.95, 37.36], [-78.24, 37.3], [-78.8, 37.37]]),
        arrow('offensive', 'union', 'Sheridan cuts off the retreat', [[-77.6, 37.15], [-78.4, 37.22], [-78.78, 37.33]]),
        arrow('offensive', 'union', 'Sherman’s Carolinas campaign', [[-81.09, 32.08], [-81.03, 34.0], [-78.9, 35.05], [-78.64, 35.78]]),
      ]),
      keyBattles: [
        battle('Battle of Five Forks', -77.596, 37.14, '1 Apr 1865', '1865-04-01', 'Sheridan’s cavalry and Warren’s infantry overwhelm Pickett at the crossroads guarding Lee’s last railway. That night Grant orders an assault along the whole Petersburg line.'),
        battle('Fall of Richmond', -77.436, 37.538, '3 Apr 1865', '1865-04-03', 'The Confederate government flees by train; fires set in the warehouses burn the business district. Black cavalry of the XXV Corps are among the first Union troops into the capital.'),
        battle('Appomattox Court House', -78.7964, 37.3773, '9 Apr 1865', '1865-04-09', 'In Wilmer McLean’s parlour Lee signs Grant’s generous terms. At the formal surrender three days later, Chamberlain orders his men to salute the passing Confederates.'),
        battle('Bennett Place', -78.97, 36.03, '26 Apr 1865', '1865-04-26', 'Johnston surrenders some 89,000 soldiers in the Carolinas, Georgia and Florida to Sherman, the largest surrender of the war.'),
      ],
    },
  ],
}
