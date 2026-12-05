export const MASTHEAD_SECTIONS = [
  'All Desks',
  'Live Updates',
  'Politics',
  'Technology',
  'Design',
  'Business',
  'Culture',
  'Opinion',
  'Saved Dossier',
];

export const LEAD_DISPATCH = {
  id: 'lead-night-edition',
  bureau: 'GLOBAL INFRASTRUCTURE',
  section: 'Politics',
  sections: ['Live Updates', 'Politics', 'Business'],
  timestamp: '02:48 UTC',
  dateline: 'GENEVA / LONDON — VOL. CXIV • NIGHT EDITION',
  readTime: '8 min read',
  author: 'Elena Vance, Chief Diplomatic Correspondent',
  image: '/images/newsroom-night.png',
  imageAlt:
    'TimesNow midnight editorial newsroom overlooking city skyline with warm desk lamps and live wire monitors',
  headline:
    'The Midnight Grid Accord: How Sixteen Maritime Capitals Rewired Sovereign Energy & Data Corridors',
  deck:
    'Behind closed doors in Geneva, treasury officials and submarine-cable operators quietly ratified a dual-jurisdiction protocol governing deep-sea power interconnects and sovereign compute routing.',
  keyPoints: [
    '16 coastal states commit $42B in joint subsea HVDC and optical trunk protection.',
    'New clearing mechanism decouples overnight grid balancing from short-term FX spikes.',
    'Enforcement begins Q3 with synchronized telemetry desks in London, Tokyo, and New York.',
  ],
  paragraphs: [
    'At 01:12 local time in Geneva, as rain swept across the Rue du Rhône, technical delegates from sixteen maritime treasuries initialed a forty-page annex that most financial markets have not yet priced in. Known internally as the Midnight Grid Accord, the agreement establishes shared sovereignty protocols for the high-voltage subsea cables and low-latency fiber trunks that carry both European renewable power and transoceanic clearing traffic.',
    'For nearly a decade, subsea infrastructure sat in an uneasy regulatory twilight—owned by private telecom consortia, insured by London syndicates, yet guarded by naval patrols operating under divergent national mandates. Following two winters of anchor-drag disruptions in the Baltic and Red Sea corridors, central bank risk officers concluded that energy transmission and sovereign settlement latency could no longer be governed in separate silos.',
    'Under the new compact, participating nations will pool real-time acoustic and optical fault telemetry into a neutral night-watch clearinghouse mirrored across London, Tokyo, and New York. Any anomalous pressure drop or routing detour automatically triggers pre-cleared capacity failover across allied grid operators within four hundred milliseconds.',
    'Critics within domestic utility boards warned that cross-border dispatch authority dilutes national rate-setting autonomy during winter peak demand. Yet bond desks reacted with measured relief: sovereign spreads on long-dated infrastructure gilts narrowed three basis points in early Asian trading as institutional underwriters welcomed enforceable physical redundancy.',
    'What emerges is a quiet architectural shift in how modern states treat nocturnal reliability. Power, capital, and computation now travel along the same seabed corridors—and for the first time, their night watch is operating from a single ledger.',
  ],
};

export const DISPATCHES = [
  {
    id: 'sovereign-yields',
    bureau: 'MARKETS',
    section: 'Business',
    sections: ['Live Updates', 'Business', 'Politics'],
    timestamp: '02:32 UTC',
    dateline: 'LONDON / FRANKFURT',
    readTime: '6 min read',
    featured: true,
    image: '/images/dispatch-markets.png',
    imageAlt:
      'Nocturnal glass financial skyline and dimly lit trading floor reflecting wet rain-slicked city streets',
    headline:
      'Global Sovereign Yields Steady as Central Banks Signal Measured Q4 Liquidity Path',
    deck:
      'Overnight gilt and bund desks held tight ranges after coordinated liquidity guidance quelled fears of an abrupt autumn collateral squeeze.',
    keyPoints: [
      '10-year benchmark yields compressed 4 bps across Frankfurt and Tokyo overnight.',
      'Primary dealers report record demand for short-duration treasury repo windows.',
      'Dollar-yen swap basis stabilized ahead of Thursday’s sovereign auction slate.',
    ],
    paragraphs: [
      'Across London and Frankfurt’s wet midnight canyons, fixed-income desks spent the early hours digesting a rare alignment of tone from three major reserve banks. Rather than telegraphing aggressive balance-sheet contraction, monetary officials emphasized predictable overnight repo availability through the final quarter.',
      'Institutional liquidity managers had braced for tighter year-end collateral haircuts after September’s corporate issuance surge. Instead, coordinated standing facility adjustments reassured primary dealers that overnight funding corridors would remain orderly even during heavy sovereign auction weeks.',
      'In Tokyo, long-bond strategists noted that pension allocators stepped back into intermediate maturities once currency hedging costs eased. While inflation swaps remain sensitive to maritime freight rates, the immediate message from the night desks is unmistakable: central banks intend to keep the plumbing quiet while fiscal debates play out in daylight.',
    ],
  },
  {
    id: 'compute-antitrust',
    bureau: 'TECH & AI',
    section: 'Technology',
    sections: ['Live Updates', 'Technology', 'Business'],
    timestamp: '02:05 UTC',
    dateline: 'BRUSSELS / SAN FRANCISCO',
    readTime: '7 min read',
    featured: true,
    image: '/images/dispatch-compute.png',
    imageAlt:
      'Low-key sovereign AI data center corridor illuminated by subtle cyan and crimson telemetry lights',
    headline:
      'Silicon Valley Awaits Landmark Cross-Border Compute & Cloud Antitrust Ruling',
    deck:
      'Regulators are poised to require portable model-weight escrow and non-discriminatory interconnect pricing across hyperscale sovereign clusters.',
    keyPoints: [
      'Draft remedies target egress fees and exclusive accelerator reservation clauses.',
      'Open hardware telemetry consortium backs standardized thermal & utilization audits.',
      'Mid-tier research labs stand to gain predictable spot access across EU and US zones.',
    ],
    paragraphs: [
      'Inside dark high-density server halls from Northern Virginia to Frankfurt, the hardware powering frontier reasoning models runs under strict thermal and contractual envelopes. This week, competition authorities on both sides of the Atlantic prepare to issue their most consequential structural ruling on compute access since the browser decrees of the late 1990s.',
      'At issue is not merely software distribution, but the physical allocation of accelerated silicon and high-bandwidth optical interconnects. Independent laboratories have argued that steep data-egress penalties and bundled training credits lock enterprise workloads into single-vendor architectures.',
      'According to briefing memos reviewed by TimesNow, the forthcoming order stops short of forced divestitures, opting instead for mandatory interconnect transparency and standardized workload portability. Engineering leads at the Frontier Compute Consortium welcomed the framework, noting that open hardware telemetry audits will let institutional buyers verify real utilization rather than relying on opaque cloud tier labels.',
    ],
  },
  {
    id: 'climate-grid-ledger',
    bureau: 'CLIMATE & ENERGY',
    section: 'Politics',
    sections: ['Politics', 'Technology'],
    timestamp: '01:40 UTC',
    dateline: 'NORTH ATLANTIC / OSLO',
    readTime: '5 min read',
    featured: true,
    image: '/images/dispatch-climate.png',
    imageAlt:
      'Offshore wind turbine array and grid battery storage station over dark Atlantic waters at dusk',
    headline:
      '150 Nations Ratify Binding Industrial Carbon Ledger & Offshore Grid Storage Compact',
    deck:
      'A unified verification standard links North Sea wind arrays with coastal gigawatt-hour battery platforms to stabilize heavy industrial baseload.',
    keyPoints: [
      'Satellite-verified emissions ledger eliminates duplicate regional carbon credits.',
      'Offshore battery platforms cut curtailment losses across North Atlantic wind belts by 31%.',
      'Heavy steel and ammonia exporters gain harmonized border-adjustment clearance.',
    ],
    paragraphs: [
      'Out beyond the continental shelf, crimson aviation beacons blink through Atlantic salt mist above rows of twelve-megawatt turbines tethered to floating lithium-iron-phosphate substations. What began as an engineering experiment in offshore curtailment recovery has now become the physical centerpiece of a 150-nation industrial accord.',
      'By pairing offshore generation directly with maritime battery platforms, grid operators can absorb midnight wind surges without overwhelming onshore transmission bottlenecks. Under the newly ratified carbon ledger, every megawatt-hour discharged into coastal steelworks carries a cryptographically signed provenance stamp.',
      'Trade ministers say the real breakthrough lies in eliminating overlapping regional accounting rules. For industrial exporters, a single verified nocturnal baseload certificate now clears customs checks from Rotterdam to Yokohama.',
    ],
  },
  {
    id: 'nocturnal-typography',
    bureau: 'DESIGN & PRINT',
    section: 'Design',
    sections: ['Design', 'Culture'],
    timestamp: '01:18 UTC',
    dateline: 'ZURICH / NEW YORK',
    readTime: '5 min read',
    featured: true,
    image: '/images/press-desk-night.png',
    imageAlt:
      'Nocturnal editorial desk with folded broadsheet newspaper and wire telemetry display',
    headline:
      'Why Architectural Broadsheet Grids Are Returning to High-Contrast Digital Interfaces',
    deck:
      'Rejecting algorithmic feed sprawl, independent publications are reviving hairline rules, serif hierarchy, and deliberate nocturnal contrast.',
    keyPoints: [
      'Zero-radius architectural framing improves long-form reading retention in low-light rooms.',
      'Paired display serifs and monospaced bureau tags restore immediate visual scannability.',
      'Editorial calm outperforms engagement-maximizing infinite feeds in subscriber retention.',
    ],
    paragraphs: [
      'For fifteen years, digital news design chased the frictionless momentum of social streams—rounded cards, pastel pills, and endless vertical inertia. Yet reader fatigue forced a quiet reckoning inside independent newsrooms.',
      'A new wave of nocturnal broadsheets has returned to the structural discipline of early twentieth-century print grids: crisp one-pixel dividers, generous margins, and restrained accent hues reserved strictly for live signal states. Rather than treating every headline as an identical tile, typographic scale once again signals editorial judgment.',
      'Eye-tracking studies conducted across late-evening subscribers show that pairing high-contrast serif headlines with compact tabular labels cuts scanning fatigue by nearly a quarter. Good typography, it turns out, is still the fastest way to respect a reader’s midnight attention.',
    ],
  },
  {
    id: 'red-sea-corridors',
    bureau: 'GEOPOLITICS',
    section: 'Politics',
    sections: ['Live Updates', 'Politics'],
    timestamp: '00:54 UTC',
    dateline: 'MUSCAT / LONDON',
    readTime: '6 min read',
    featured: false,
    image: null,
    headline: 'Red Sea Freight Corridors Stabilize Under Joint Maritime Protocol',
    deck:
      'Container insurers cut emergency war-risk surcharges after automated convoy transponders lowered transit delays across southern choke points.',
    keyPoints: [
      'Hull insurance premiums trimmed 18% for vessels using verified corridor transponders.',
      'Suez-bound container cadence reaches highest weekly volume since November.',
    ],
    paragraphs: [
      'Maritime underwriters in London issued revised transit bulletins tonight after four consecutive weeks of uninterrupted scheduled convoy passages through the Bab el-Mandeb strait.',
      'Shipping executives credit a quiet operational shift: neutral transponder corridors paired with shared coastal radar telemetry have reduced unplanned rerouting around the Cape of Good Hope, shaving eleven days off Europe-to-Singapore schedules.',
      'While diplomatic monitors caution that regional ceasefires remain fragile, supply-chain analysts say normalized sailing times are already easing inventory buffers ahead of winter manufacturing cycles.',
    ],
  },
  {
    id: 'mars-jezero-telemetry',
    bureau: 'SCIENCE & SPACE',
    section: 'Technology',
    sections: ['Live Updates', 'Technology'],
    timestamp: '00:35 UTC',
    dateline: 'PASADENA / MADRID',
    readTime: '4 min read',
    featured: false,
    image: null,
    headline:
      'Jezero Crater Core Telemetry Confirms Ancient Subsurface Mineral Stratification',
    deck:
      'Deep-spectrum laser spectrometry relayed through Madrid’s night dish reveals intact carbonate bands beneath deltaic sediment.',
    keyPoints: [
      'Three-meter core sample preserves unbroken lacustrine mineral horizons.',
      'Sample return canister sealed ahead of next orbital relay window.',
    ],
    paragraphs: [
      'Data packets arriving via Spain’s deep-space receiver array just after midnight confirmed what planetary geologists have spent four years hunting: undisturbed carbonate layers tucked beneath Jezero Crater’s ancient river delta.',
      'Because carbonate matrices trap organic chemical signatures with minimal radiation degradation, the sealed titanium core tube immediately vaults to the top of the priority return manifest.',
    ],
  },
  {
    id: 'night-archives-culture',
    bureau: 'CULTURE & MEDIA',
    section: 'Culture',
    sections: ['Culture', 'Design'],
    timestamp: '00:12 UTC',
    dateline: 'BERLIN / KYOTO',
    readTime: '6 min read',
    featured: false,
    image: null,
    headline:
      'The Slow Revival of Late-Night Civic Reading Rooms Across Berlin and Kyoto',
    deck:
      'Subscriber-funded libraries and analog print ateliers are opening after dusk for citizens seeking screen-light respite and deep archival study.',
    keyPoints: [
      'Membership reading rooms report 40% year-over-year growth among analysts and designers.',
      'Hybrid microfilm-and-digital terminals bridge 19th-century print with live wire feeds.',
    ],
    paragraphs: [
      'Down a quiet courtyard off Torstraße in Berlin—and along a timbered canal lane in Kyoto—warm tungsten desk lamps stay lit until two in the morning. Inside, phones remain sealed in felt lockers while readers leaf through linen-bound quarterlies and microfiche broadsheets.',
      'Curators of these nocturnal reading rooms say demand is driven less by nostalgia than by cognitive necessity. When news arrives as an uninterrupted firehose, physical silence becomes a scarce civic utility.',
    ],
  },
  {
    id: 'editorial-opinion-watch',
    bureau: 'OPINION',
    section: 'Opinion',
    sections: ['Opinion', 'Politics'],
    timestamp: '23:50 UTC',
    dateline: 'NEW YORK — EDITORIAL BOARD',
    readTime: '5 min read',
    featured: false,
    image: null,
    headline:
      'Why Independent Reporting Requires Zero-Tracker Reader Compacts',
    deck:
      'Advertising surveillance hollowed out editorial trust. Encrypted, subscriber-first architecture offers journalism a durable path back to authority.',
    keyPoints: [
      'Direct reader compacts align newsroom incentives with accuracy over outrage.',
      'Minimal session telemetry proves security need not compromise reader privacy.',
    ],
    paragraphs: [
      'For two decades, the prevailing wisdom of digital publishing insisted that journalism could only survive by monetizing the behavioral exhaust of its readers. Every page load carried dozens of third-party scripts auctioning attention in milliseconds.',
      'That bargain failed both parties. Readers grew cynical of click-engineered panic, while newsrooms watched margins evaporate into ad-tech intermediaries. At TimesNow, our Reader Compact rests on a simpler premise: a subscriber pays for verification, clarity, and privacy—never to be profiled in the dark.',
    ],
  },
];

export const BREAKING_WIRE_ITEMS = [
  {
    desk: 'MARKETS',
    dispatchId: 'sovereign-yields',
    headline:
      'Global Sovereign Yields Steady as Central Banks Signal Measured Q4 Liquidity Path',
  },
  {
    desk: 'TECH ANTITRUST',
    dispatchId: 'compute-antitrust',
    headline:
      'Silicon Valley Awaits Landmark Cross-Border Compute & Cloud Antitrust Ruling',
  },
  {
    desk: 'CLIMATE SUMMIT',
    dispatchId: 'climate-grid-ledger',
    headline:
      '150 Nations Ratify Binding Industrial Carbon Ledger & Grid Storage Compact',
  },
  {
    desk: 'MARS DISPATCH',
    dispatchId: 'mars-jezero-telemetry',
    headline:
      'Jezero Crater Core Telemetry Confirms Ancient Subsurface Mineral Stratification',
  },
];

export const LIVE_NIGHT_WIRE = [
  {
    id: 'wire-01',
    dispatchId: 'lead-night-edition',
    bureau: 'INFRASTRUCTURE',
    timestamp: '02:48 UTC',
    headline: 'Sixteen Maritime Capitals Ratify Midnight Grid & Subsea Cable Accord',
    urgent: true,
  },
  {
    id: 'wire-02',
    dispatchId: 'sovereign-yields',
    bureau: 'MARKETS',
    timestamp: '02:32 UTC',
    headline: 'Tokyo & Frankfurt Yield Curves Hold Tight Range Ahead of Auction',
    urgent: false,
  },
  {
    id: 'wire-03',
    dispatchId: 'compute-antitrust',
    bureau: 'TECH & AI',
    timestamp: '02:05 UTC',
    headline: 'Frontier Compute Consortium Backs Open Interconnect Portability Rules',
    urgent: false,
  },
  {
    id: 'wire-04',
    dispatchId: 'red-sea-corridors',
    bureau: 'GEOPOLITICS',
    timestamp: '00:54 UTC',
    headline: 'Red Sea Freight Corridors Stabilize Under Joint Maritime Protocol',
    urgent: false,
  },
  {
    id: 'wire-05',
    dispatchId: 'mars-jezero-telemetry',
    bureau: 'SCIENCE',
    timestamp: '00:35 UTC',
    headline: 'Jezero Crater Deep-Core Spectrometry Confirms Carbonate Bands',
    urgent: false,
  },
];

export const GLOBAL_BUREAUS = [
  { code: 'NYC', city: 'New York', offsetHours: -5, status: 'Night Desk' },
  { code: 'LDN', city: 'London', offsetHours: 0, status: 'Wire Lead' },
  { code: 'TYO', city: 'Tokyo', offsetHours: 9, status: 'Morning Open' },
  { code: 'BER', city: 'Berlin', offsetHours: 1, status: 'Print Lock' },
];

export const ARCHIVE_EDITIONS = [
  {
    year: '1884',
    volume: 'Vol. I • No. 14',
    dateline: 'NEW YORK — NOVEMBER 18, 1884',
    desk: 'TELEGRAPH & MARITIME',
    headline:
      'Prime Meridian Telegraphy Synchronizes Atlantic Shipping Timepieces',
    synopsis:
      'Following the Washington Meridian Conference, TimesNow inaugurated synchronized midnight wire dispatches across transatlantic cable stations, standardizing harbor chronometers from Liverpool to New York.',
    dispatch: {
      id: 'archive-1884',
      bureau: '1884 ARCHIVE',
      section: 'Archive',
      sections: ['Politics'],
      timestamp: 'NOV 18, 1884',
      dateline: 'NEW YORK — VOL. I • ARCHIVAL CLIPPING',
      readTime: '4 min read',
      author: 'TimesNow Historical Desk',
      image: '/images/press-desk-night.png',
      imageAlt: 'Archival TimesNow broadsheet edition from 1884',
      headline:
        'Prime Meridian Telegraphy Synchronizes Atlantic Shipping Timepieces',
      deck:
        'Synchronized midnight pulses along the transatlantic cable unite coastal observatories and merchant steamship timetables.',
      keyPoints: [
        'Greenwich mean time adopted as baseline for international telegraph clearing.',
        'Harbor time-balls drop within half-second tolerance across four Atlantic ports.',
      ],
      paragraphs: [
        'At the stroke of midnight by the newly agreed universal meridian, operators at the Heart’s Content cable station transmitted a single uninterrupted pulse that set chronometers simultaneously along the piers of New York, Boston, and Liverpool.',
        'Shipmasters long accustomed to reconciling discordant local solar noon tables welcomed the decree as the greatest safeguard to winter steam navigation since the iron hull.',
      ],
    },
  },
  {
    year: '1929',
    volume: 'Vol. XLVI • Special Night',
    dateline: 'WALL STREET — OCTOBER 29, 1929',
    desk: 'FINANCE ARCHIVE',
    headline:
      'Ticker Tape Delays Stretch Past Dusk as Clearing Houses Convene Emergency Session',
    synopsis:
      'Sixteen million shares crossed the Big Board before gaslight lamps were lit along Broad Street, prompting TimesNow’s midnight extra on liquidity stabilization.',
    dispatch: {
      id: 'archive-1929',
      bureau: '1929 ARCHIVE',
      section: 'Archive',
      sections: ['Business'],
      timestamp: 'OCT 29, 1929',
      dateline: 'NEW YORK — VOL. XLVI • ARCHIVAL CLIPPING',
      readTime: '5 min read',
      author: 'TimesNow Historical Desk',
      image: '/images/dispatch-markets.png',
      imageAlt: 'Financial district midnight archive clipping',
      headline:
        'Ticker Tape Delays Stretch Past Dusk as Clearing Houses Convene Emergency Session',
    deck:
        'Clerks tallied margin ledgers by desk lamp through midnight as exchange governors suspended afternoon curb settlements.',
      keyPoints: [
        'Record single-day volume overwhelmed pneumatic floor tubes by two hours.',
        'Emergency banking pool assembled overnight at 23 Wall Street.',
      ],
      paragraphs: [
        'Long after the closing bell fell silent at three o’clock, telegraph ribbons continued chattering inside brokerage basements from Trinity Place to Hanover Square.',
        'TimesNow correspondents stationed outside the clearing house reported couriers running fresh margin sheets through cold rain past midnight as bankers debated morning liquidity pledges.',
      ],
    },
  },
  {
    year: '1969',
    volume: 'Vol. LXXXVI • Lunar Extra',
    dateline: 'HOUSTON / LONDON — JULY 20, 1969',
    desk: 'AEROSPACE ARCHIVE',
    headline:
      'Sea of Tranquility Telemetry Confirmed as Eagle Touches Down on Lunar Basalt',
    synopsis:
      'Pressrooms paused the midnight rotary run for twelve minutes to set lead type carrying the first verified surface transcript from Tranquility Base.',
    dispatch: {
      id: 'archive-1969',
      bureau: '1969 ARCHIVE',
      section: 'Archive',
      sections: ['Technology'],
      timestamp: 'JUL 20, 1969',
      dateline: 'HOUSTON — VOL. LXXXVI • ARCHIVAL CLIPPING',
      readTime: '5 min read',
      author: 'TimesNow Historical Desk',
      image: '/images/newsroom-night.png',
      imageAlt: 'Night edition rotary newsroom archive',
      headline:
        'Sea of Tranquility Telemetry Confirmed as Eagle Touches Down on Lunar Basalt',
      deck:
        'With less than thirty seconds of descent propellant remaining, telemetry locked solid across Parkes and Goldstone dishes.',
      keyPoints: [
        'Live S-band telemetry verified lander stability at 20:17 UTC.',
        'Midnight broadsheet edition sold 420,000 copies before sunrise.',
      ],
      paragraphs: [
        'In the hush of Mission Control’s viewing gallery, the crackle of static gave way to four words that sent linotype operators racing across our forty-third street composing room.',
        'Within twenty minutes, fresh ink dried on the Night Edition front page, preserving the exact coordinate readouts and heartbeat telemetry transmitted across a quarter-million miles of vacuum.',
      ],
    },
  },
  {
    year: '1989',
    volume: 'Vol. CV • Berlin Dispatch',
    dateline: 'BERLIN — NOVEMBER 9, 1989',
    desk: 'EUROPEAN BUREAU',
    headline:
      'Bornholmer Strasse Crossing Opens at Midnight as Crowds Dismantle Concrete Barrier',
    synopsis:
      'Filed via portable telex from West Berlin, our correspondent chronicled the stunned stillness before border guards lifted the frontier gate.',
    dispatch: {
      id: 'archive-1989',
      bureau: '1989 ARCHIVE',
      section: 'Archive',
      sections: ['Politics'],
      timestamp: 'NOV 09, 1989',
      dateline: 'BERLIN — VOL. CV • ARCHIVAL CLIPPING',
      readTime: '5 min read',
      author: 'TimesNow European Bureau',
      image: '/images/press-desk-night.png',
      imageAlt: 'European bureau night dispatch',
      headline:
        'Bornholmer Strasse Crossing Opens at Midnight as Crowds Dismantle Concrete Barrier',
      deck:
        'Telex lines hummed until dawn as twenty-eight years of urban partition dissolved in a single autumn night.',
      keyPoints: [
        'First barrier lifted at 23:30 CET without a single shot fired.',
        'Simultaneous morning broadsheets printed in Berlin, London, and New York.',
      ],
      paragraphs: [
        'No official order had reached the outer watchtowers when thousands gathered beneath the sodium streetlamps near Bornholmer Strasse.',
        'By midnight, strangers were embracing atop the concrete parapet while our bureau telexed eyewitness dispatches across three time zones before the morning presses rolled.',
      ],
    },
  },
  {
    year: '2008',
    volume: 'Vol. CX • Overnight Wire',
    dateline: 'LONDON / NEW YORK — SEPTEMBER 15, 2008',
    desk: 'GLOBAL MARKETS',
    headline:
      'Central Banks Open Unlimited Dollar Swap Lines as Interbank Lending Freezes',
    synopsis:
      'A forensic reconstruction of the weekend treasury negotiations that reshaped sovereign liquidity backstops for the modern era.',
    dispatch: {
      id: 'archive-2008',
      bureau: '2008 ARCHIVE',
      section: 'Archive',
      sections: ['Business'],
      timestamp: 'SEP 15, 2008',
      dateline: 'NEW YORK — VOL. CX • ARCHIVAL CLIPPING',
      readTime: '6 min read',
      author: 'TimesNow Markets Desk',
      image: '/images/dispatch-markets.png',
      imageAlt: '2008 overnight financial archive',
      headline:
        'Central Banks Open Unlimited Dollar Swap Lines as Interbank Lending Freezes',
      deck:
        'Midnight conference calls linked the Fed, ECB, and Bank of England in an unprecedented liquidity shield.',
      keyPoints: [
        'Overnight commercial paper spreads spiked to historic highs before Tokyo open.',
        'Coordinated swap facilities laid groundwork for permanent standing windows.',
      ],
      paragraphs: [
        'Between midnight London time and the opening bell in Tokyo, monetary policy crossed into uncharted architecture. Commercial paper desks found no bids until reserve authorities intervened jointly.',
        'Archival notes from that week reveal how closely modern collateral management still echoes the emergency protocols drafted during those seventy-two hours.',
      ],
    },
  },
  {
    year: '2026',
    volume: 'Vol. CXIV • Current Edition',
    dateline: 'GENEVA / LONDON — TONIGHT',
    desk: 'NIGHT EDITION',
    headline:
      'The Midnight Grid Accord: Sixteen Capitals Synchronize Sovereign Energy & Compute',
    synopsis:
      'Tonight’s flagship edition tracks the convergence of subsea power interconnects, sovereign AI governance, and encrypted reader-first journalism.',
    dispatch: LEAD_DISPATCH,
  },
];

export const ALL_DISPATCH_LOOKUP = [
  LEAD_DISPATCH,
  ...DISPATCHES,
  ...ARCHIVE_EDITIONS.map((edition) => edition.dispatch),
].reduce((acc, item) => {
  acc[item.id] = item;
  return acc;
}, {});
