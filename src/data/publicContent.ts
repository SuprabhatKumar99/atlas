import { ATLAS_IMAGES } from './assets';

export interface SolutionItem {
  slug: string;
  title: string;
  kicker: string;
  summary: string;
  description: string;
  image?: string;
  metrics: { label: string; value: string }[];
  capabilities: string[];
  workflowSteps: string[];
}

export interface IndustryItem {
  slug: string;
  title: string;
  summary: string;
  challenge: string;
  solution: string;
  useCaseMetric: string;
  useCaseDetail: string;
  capabilities: string[];
}

export interface ArticleItem {
  slug: string;
  title: string;
  category: 'Supply Chain Insights' | 'Technology' | 'Case Studies' | 'Sustainability' | 'Industry Reports';
  publishedAt: string;
  readTime: string;
  author: string;
  role: string;
  excerpt: string;
  image?: string;
  body: string[];
}

export interface HelpGuide {
  id: string;
  category: 'Tracking' | 'Operations' | 'Account & Security' | 'Troubleshooting';
  title: string;
  summary: string;
  steps: string[];
}

export const SOLUTIONS_DATA: SolutionItem[] = [
  {
    slug: 'road-transportation',
    title: 'Road Transportation',
    kicker: '01. Ground Freight',
    summary: 'Real-time corridor telemetry, electric & heavy fleet dispatch, and dynamic dock appointment scheduling.',
    description: 'Unify regional LTL, full truckload, and cold-chain drayage under a single dispatch plane. ATLAS correlates ELD telemetry, weigh-station queues, and loading-bay availability to eliminate empty miles.',
    metrics: [
      { label: 'Average Empty-Mile Reduction', value: '18.4%' },
      { label: 'Dock Turnaround Cadence', value: '34 min' },
      { label: 'Simulated Corridor Coverage', value: '420 lanes' },
    ],
    capabilities: [
      'Continuous GPS and thermal reefer telemetry per trailer',
      'Automated carrier scorecards and SLA exception routing',
      'Cross-dock consolidation and multi-stop load planning',
    ],
    workflowSteps: [
      'Ingest shipment manifest and vehicle capacity constraints',
      'Assign optimal ground corridor with live weather overlay',
      'Automate arrival alerts at receiving warehouse bays',
    ],
  },
  {
    slug: 'ocean-freight',
    title: 'Ocean Freight',
    kicker: '02. Maritime Logistics',
    summary: 'End-to-end container visibility from port gate-in through deep-sea transit, berth queuing, and inland rail handoff.',
    description: 'Track container vessels across trans-Pacific, Asia–Europe, and trans-Atlantic shipping lanes. Monitor berth congestion, transshipment dwell times, and automated bills of lading in one unified workspace.',
    image: ATLAS_IMAGES.oceanFreight,
    metrics: [
      { label: 'Container Dwell Reduction', value: '22.0%' },
      { label: 'Maritime Corridors Modeled', value: '118 lanes' },
      { label: 'Customs Pre-Clearance Rate', value: '97.2%' },
    ],
    capabilities: [
      'AIS vessel position synthesis and berth arrival prediction',
      'Demurrage and detention exposure warnings',
      'Multi-leg transshipment dependency tracking',
    ],
    workflowSteps: [
      'Consolidate FCL/LCL bookings with verified container seals',
      'Monitor oceanic weather systems and port queue deltas',
      'Trigger inland drayage and customs release prior to discharge',
    ],
  },
  {
    slug: 'air-freight',
    title: 'Air Freight',
    kicker: '03. Express Aviation',
    summary: 'Time-critical wide-body charter and belly-cargo coordination with tarmac-to-door chain of custody.',
    description: 'Built for high-value semiconductors, aerospace assemblies, and cold-chain biologics where every hour matters. Synchronize ULD buildup, airport tarmac handoffs, and customs priority lanes.',
    image: ATLAS_IMAGES.airCargo,
    metrics: [
      { label: 'Priority On-Time Arrival', value: '98.6%' },
      { label: 'Tarmac Transfer Window', value: '48 min' },
      { label: 'Cold-Chain Excursion Rate', value: '<0.08%' },
    ],
    capabilities: [
      'AWB milestone synchronization from acceptance to recovery',
      'Active thermal container monitoring (-20°C to +25°C)',
      'Automated air-to-road final-mile courier dispatch',
    ],
    workflowSteps: [
      'Book capacity across dedicated freighters and partner networks',
      'Verify security screening and thermal packaging telemetry',
      'Coordinate priority customs clearance upon wheels-down',
    ],
  },
  {
    slug: 'rail-logistics',
    title: 'Rail Logistics',
    kicker: '04. Intermodal Corridors',
    summary: 'High-capacity, low-carbon intermodal rail corridors bridging deep-water ports with inland distribution hubs.',
    description: 'Shift long-haul inland freight from diesel highways to electrified rail networks. ATLAS calculates cost-versus-carbon trade-offs and coordinates seamless container lift-on/lift-off schedules.',
    metrics: [
      { label: 'CO2 Reduction vs. Road', value: '68.5%' },
      { label: 'Intermodal Terminals', value: '64 hubs' },
      { label: 'Cost Efficiency Gain', value: '31.0%' },
    ],
    capabilities: [
      'Port-to-inland rail slot reservation and consist visibility',
      'Carbon accounting per ton-kilometer',
      'Automated drayage synchronization at destination ramps',
    ],
    workflowSteps: [
      'Evaluate road-to-rail conversion eligibility by lane',
      'Schedule port crane-to-railcar transfer windows',
      'Track consist milestones through inland hub release',
    ],
  },
  {
    slug: 'warehouse-management',
    title: 'Warehouse Management',
    kicker: '05. Spatial Digital Twins',
    summary: 'Live spatial floor plans, rack-level occupancy heatmaps, and autonomous mobile robot coordination.',
    description: 'Replace blind spreadsheet WMS tables with an interactive facility digital twin. Inspect storage zones, cold-chain vaults, loading bay utilization, and throughput bottlenecks in real time.',
    image: ATLAS_IMAGES.warehouseAutomation,
    metrics: [
      { label: 'Pick-Path Efficiency', value: '+29.4%' },
      { label: 'Space Utilization Balance', value: '84.5%' },
      { label: 'Order Accuracy Rate', value: '99.7%' },
    ],
    capabilities: [
      'Interactive SVG facility maps with live occupancy heatmaps',
      'Automated inbound receiving and outbound staging assignment',
      'Cold-chain and bonded customs zone telemetry',
    ],
    workflowSteps: [
      'Map pallet zones, aisles, and dock doors in the digital twin',
      'Balance inbound flows dynamically when zones cross 85%',
      'Verify picking, packing, and seal handoff per bay',
    ],
  },
  {
    slug: 'inventory-management',
    title: 'Inventory Management',
    kicker: '06. Multi-Echelon Stock',
    summary: 'Network-wide SKU visibility, batch traceability, aging analytics, and automated reorder calibration.',
    description: 'Prevent costly stockouts without trapping working capital in overstock. ATLAS links real-time warehouse balances with in-transit shipments so planners see true available-to-promise inventory.',
    metrics: [
      { label: 'Working Capital Freed', value: '14.2%' },
      { label: 'Stockout Incidents', value: '-41.0%' },
      { label: 'Batch Trace Resolution', value: '<4 sec' },
    ],
    capabilities: [
      'Cross-facility inventory valuation and turnover benchmarks',
      'Automated low-stock and overstock threshold alerts',
      'Lot, batch, and expiration aging histograms',
    ],
    workflowSteps: [
      'Unify SKU counts across all regional fulfillment hubs',
      'Flag critical safety-stock breaches against supplier lead times',
      'Generate balanced inter-warehouse stock transfer orders',
    ],
  },
  {
    slug: 'supply-chain-optimization',
    title: 'Supply Chain Optimization',
    kicker: '07. Network Topology',
    summary: 'End-to-end dependency mapping from raw component suppliers through distribution centers to final customers.',
    description: 'Illuminate single-point bottlenecks before they halt production lines. Supply Chain X-Ray traces every shipment across upstream suppliers, carriers, warehouses, and downstream customer orders.',
    metrics: [
      { label: 'Disruption Response Speed', value: '3.8x faster' },
      { label: 'Network Cost Optimization', value: '11.6%' },
      { label: 'Multi-Tier Visibility', value: 'Tier 1–3' },
    ],
    capabilities: [
      'Interactive node-topology canvas with bottleneck highlighting',
      'What-if lane and mode cost/carbon comparison modeling',
      'Supplier risk scoring tied directly to active purchase orders',
    ],
    workflowSteps: [
      'Connect suppliers, manufacturing plants, hubs, and retailers',
      'Detect capacity saturation and upstream reliability drift',
      'Execute pre-vetted contingency reroutes across modes',
    ],
  },
  {
    slug: 'last-mile-delivery',
    title: 'Last-Mile Delivery',
    kicker: '08. Final Fulfillment',
    summary: 'Precision urban dispatch, real-time customer ETAs, and verified proof-of-delivery workflows.',
    description: 'Close the visibility gap on the most expensive leg of logistics. Coordinate micro-fulfillment hubs, electric delivery vans, and branded public shipment tracking portals.',
    metrics: [
      { label: 'First-Attempt Delivery', value: '96.8%' },
      { label: 'Support Inquiry Drop', value: '-52.0%' },
      { label: 'ETA Precision Window', value: '±15 min' },
    ],
    capabilities: [
      'Kanban order fulfillment orchestration from pick to dispatch',
      'Public zero-login tracking experience for customers',
      'Automated delivery exception escalation',
    ],
    workflowSteps: [
      'Batch urban orders by delivery window and vehicle range',
      'Provide live milestone tracking links to end recipients',
      'Capture digital proof of delivery and close order lifecycle',
    ],
  },
  {
    slug: 'international-logistics',
    title: 'International Logistics',
    kicker: '09. Cross-Border Trade',
    summary: 'Multi-modal global corridors, digital customs documentation, and unified landed-cost intelligence.',
    description: 'Operate seamlessly across North America, Europe, Asia-Pacific, and the Middle East. Centralize commercial invoices, bills of lading, tariff codes, and cross-border compliance checks.',
    image: ATLAS_IMAGES.heroPort,
    metrics: [
      { label: 'Customs Clearance Time', value: '-37.0%' },
      { label: 'Active Global Hubs', value: '12 flagship' },
      { label: 'Trade Lane Compliance', value: '99.4%' },
    ],
    capabilities: [
      'Centralized customs packet verification per shipment',
      'Multi-currency landed cost and duty visibility',
      '24-hour operational replay across global time zones',
    ],
    workflowSteps: [
      'Validate export/import manifests prior to vessel loading',
      'Coordinate multi-carrier handoffs across ocean, air, and rail',
      'Deliver audit-ready compliance archives for every border crossing',
    ],
  },
];

export const INDUSTRIES_DATA: IndustryItem[] = [
  {
    slug: 'ecommerce',
    title: 'E-Commerce',
    summary: 'High-velocity order orchestration and multi-hub inventory positioning for rapid fulfillment.',
    challenge: 'Volatile promotional spikes create warehouse bottlenecks and split-shipment margin erosion.',
    solution: 'ATLAS balances SKU allocation across regional hubs and automates Kanban pick-pack-dispatch workflows.',
    useCaseMetric: '97.4% Next-Day Fulfillment (Illustrative)',
    useCaseDetail: 'Simulated retail network reduced split shipments by 28% using dynamic regional hub allocation.',
    capabilities: ['Multi-hub inventory balancing', 'Automated carrier rate shopping', 'Public customer tracking portal'],
  },
  {
    slug: 'retail',
    title: 'Retail & Apparel',
    summary: 'Seasonal collection replenishment from overseas factories to omnichannel distribution centers.',
    challenge: 'Port congestion delays seasonal floor sets and forces expensive emergency air freight.',
    solution: 'Early maritime berth warnings allow planners to shift critical SKUs onto intermodal rail weeks ahead.',
    useCaseMetric: '21% Lower Expedite Spend (Illustrative)',
    useCaseDetail: 'Demonstration retail corridor cut emergency air-freight surcharges through 14-day disruption visibility.',
    capabilities: ['Purchase order to container linking', 'Cross-dock retail store allocation', 'Overstock aging alerts'],
  },
  {
    slug: 'manufacturing',
    title: 'Industrial Manufacturing',
    summary: 'Synchronized inbound component logistics supporting lean, just-in-sequence production lines.',
    challenge: 'A single delayed Tier-2 subassembly can idle an entire assembly plant at high hourly cost.',
    solution: 'Supply Chain X-Ray ties every inbound shipment directly to factory safety-stock thresholds.',
    useCaseMetric: '99.1% Line-Side Availability (Illustrative)',
    useCaseDetail: 'Simulated industrial plant avoided 42 hours of projected downtime via automated safety-stock rerouting.',
    capabilities: ['Supplier reliability scorecards', 'Inbound dock scheduling', 'Component batch traceability'],
  },
  {
    slug: 'automotive',
    title: 'Automotive & EV Mobility',
    summary: 'Specialized transport governance for high-voltage battery packs and global powertrain assemblies.',
    challenge: 'Hazardous-material compliance and strict assembly-line windows leave zero margin for blind spots.',
    solution: 'Bonded storage telemetry and dedicated rail/road corridors ensure compliant, on-sequence delivery.',
    useCaseMetric: '16.8% Lower Freight Emissions (Illustrative)',
    useCaseDetail: 'Modeled European EV corridor transitioned 45% of battery movements to electrified intermodal rail.',
    capabilities: ['Hazmat & bonded zone compliance', 'Rail/road multimodal routing', 'Vehicle health telemetry'],
  },
  {
    slug: 'pharmaceuticals',
    title: 'Pharmaceuticals & Life Sciences',
    summary: 'Continuous cold-chain integrity and audit-grade chain of custody for temperature-sensitive biologics.',
    challenge: 'Minor thermal excursions during customs holds can invalidate millions in critical therapies.',
    solution: 'Real-time -18°C vault and reefer telemetry triggers immediate contingency transfers upon variance.',
    useCaseMetric: '99.92% Thermal Compliance (Illustrative)',
    useCaseDetail: 'Simulated biologics corridor maintained continuous temperature logs across 14,000 air-road handoffs.',
    capabilities: ['Continuous thermal sensor logging', 'Priority customs documentation', 'Batch recall traceability'],
  },
  {
    slug: 'agriculture',
    title: 'Agriculture & Commodities',
    summary: 'Bulk port terminal coordination and seasonal harvest corridor capacity planning.',
    challenge: 'Harvest surges overwhelm rural road fleets and port grain/container berths simultaneously.',
    solution: 'Predictive fleet utilization dashboards and rail-port staging synchronize harvest export flows.',
    useCaseMetric: '24% Faster Port Turnaround (Illustrative)',
    useCaseDetail: 'Modeled export corridor aligned railcar arrivals directly with deep-sea vessel loading windows.',
    capabilities: ['Seasonal capacity forecasting', 'Port queue monitoring', 'Intermodal rail allocation'],
  },
  {
    slug: 'food-and-beverages',
    title: 'Food & Beverages',
    summary: 'Shelf-life sensitive cold-chain distribution with FEFO (First-Expired, First-Out) warehouse discipline.',
    challenge: 'Long dwell times and inconsistent cold-storage rotation lead to preventable spoilage.',
    solution: 'Inventory aging histograms and automated cold-vault routing preserve freshness from origin to shelf.',
    useCaseMetric: '31% Spoilage Reduction (Illustrative)',
    useCaseDetail: 'Simulated fresh-goods network accelerated cross-dock transfer times below 90 minutes.',
    capabilities: ['FEFO batch aging telemetry', 'Cold-chain warehouse digital twin', 'Reefer fleet health alerts'],
  },
  {
    slug: 'electronics',
    title: 'High-Tech & Electronics',
    summary: 'High-value air and secure road transport for semiconductors, servers, and optical hardware.',
    challenge: 'High unit value demands tight security seals, customs accuracy, and compressed transit times.',
    solution: 'End-to-end air-cargo milestone tracking pairs security-verified documentation with priority delivery.',
    useCaseMetric: '98.8% Express SLA Adherence (Illustrative)',
    useCaseDetail: 'Modeled Taipei–Rotterdam–Chicago hardware corridor unified air and rail handoffs under one SLA.',
    capabilities: ['High-value seal verification', 'Multi-modal cost/time optimizer', 'Global customs packet vault'],
  },
];

export const ARTICLES_DATA: ArticleItem[] = [
  {
    slug: 'geospatial-digital-twins-global-corridors',
    title: 'Building Geospatial Digital Twins for Multi-Modal Supply Chains',
    category: 'Technology',
    publishedAt: 'November 18, 2026',
    readTime: '6 min read',
    author: 'Elena Rostova',
    role: 'VP of Global Operations (Demo Author)',
    excerpt: 'Why tabular shipment spreadsheets fail during cascading port disruptions, and how unified coordinate-first interfaces compress executive decision latency.',
    image: ATLAS_IMAGES.heroPort,
    body: [
      'Modern enterprise supply chains move thousands of interdependent consignments across ocean vessels, wide-body freighters, intermodal rail corridors, and regional trucking fleets simultaneously. Yet many operations teams still inspect these flows through fragmented spreadsheets and disconnected carrier portals.',
      'A geospatial digital twin treats geography, capacity, and time as first-class operational dimensions. Instead of hunting across six tabs to understand whether a North Atlantic gale will starve an assembly plant in Antwerp, planners see the storm corridor, the affected container vessels, the linked purchase orders, and the downstream warehouse safety-stock buffer in a single spatial plane.',
      'Crucially, operational visibility must pair live telemetry with deterministic historical replay. When an exception occurs overnight, teams need to scrub back through the last 24 hours of route velocity and hub throughput to pinpoint root causes rather than relying on post-hoc carrier emails.',
      'In ATLAS demonstration workflows, unifying route telemetry, warehouse rack occupancy, and supplier reliability reduces exception triage from hours of manual reconciliation to a focused five-minute mitigation workflow.',
    ],
  },
  {
    slug: 'decarbonizing-intermodal-corridors-rail-ocean',
    title: 'Quantifying Carbon-to-Cost Trade-Offs Across Ocean, Rail, and Air Lanes',
    category: 'Sustainability',
    publishedAt: 'November 04, 2026',
    readTime: '5 min read',
    author: 'Henrik Lindholm',
    role: 'Principal Network Architect (Demo Author)',
    excerpt: 'Practical Scope 3 freight accounting models that let dispatchers balance transit speed, landed cost, and CO2 intensity at booking time.',
    image: ATLAS_IMAGES.oceanFreight,
    body: [
      'Scope 3 transportation emissions frequently represent the largest controllable carbon footprint for global manufacturers and retailers. Historically, emissions reporting happened months after delivery—far too late to influence routing decisions.',
      'By embedding deterministic emissions factors directly into route planning, planners can compare air freight, road haulage, intermodal rail, and ocean corridors side-by-side before tendering a load. Shifting just 18% of non-urgent long-haul road volume to electrified rail corridors yields double-digit reductions in both carbon intensity and cost per ton-kilometer.',
      'ATLAS Carbon Intelligence surfaces emissions by individual shipment, trade corridor, transport mode, and geographic region so sustainability targets operate alongside on-time delivery KPIs rather than in an isolated annual report.',
    ],
  },
  {
    slug: 'warehouse-floor-plan-telemetry-throughput',
    title: 'Inside the High-Bay Warehouse Digital Twin: Solving Zone Saturation',
    category: 'Supply Chain Insights',
    publishedAt: 'October 22, 2026',
    readTime: '7 min read',
    author: 'Priya Nair',
    role: 'Director of Fulfillment Engineering (Demo Author)',
    excerpt: 'How live pallet occupancy heatmaps and cross-dock staging analytics prevent inbound congestion before trucks queue at the gate.',
    image: ATLAS_IMAGES.warehouseAutomation,
    body: [
      'A warehouse rarely fails uniformly. Long before total building utilization reaches 100%, a single saturated zone—such as a cold-chain vault or outbound dispatch staging lane—creates ripple effects across receiving docks and carrier wait times.',
      'Spatial digital twins expose micro-congestion visually. By rendering receiving docks, high-bay aisles, cold-chain vaults, and bonded customs areas with live occupancy gradients, site supervisors spot approaching saturation at 85% and rebalance incoming containers to alternate zones or regional hubs.',
      'Paired with automated mobile robot task counts and bay-level arrival timelines, digital twin interfaces turn warehouse management from reactive firefighting into predictable flow control.',
    ],
  },
  {
    slug: 'case-study-cold-chain-biologics-corridor',
    title: 'Illustrative Case Study: Zero-Excursion Biologics Across Three Continents',
    category: 'Case Studies',
    publishedAt: 'October 09, 2026',
    readTime: '5 min read',
    author: 'ATLAS Editorial Team',
    role: 'Demonstration Research',
    excerpt: 'How a simulated life-sciences network unified air freight thermal telemetry, bonded customs pre-clearance, and warehouse cold vaults.',
    image: ATLAS_IMAGES.airCargo,
    body: [
      'Note: This article presents an illustrative demonstration scenario designed to showcase ATLAS platform capabilities.',
      'In a modeled global biologics distribution network spanning Tokyo, Rotterdam, and Savannah, customs inspection holds accounted for 64% of thermal excursion risk. Paper-based commercial invoices routinely delayed clearance after aircraft unloading.',
      'By linking digital customs packets directly to each air cargo shipment and monitoring reefer temperatures continuously inside the Operations Command Center, the simulated operations team cleared 97% of consignments prior to touchdown and routed immediate standby transfers whenever thermal variance exceeded 0.5°C.',
    ],
  },
  {
    slug: 'q4-global-port-congestion-outlook',
    title: '2026–2027 Intermodal Corridor Resilience & Port Capacity Report',
    category: 'Industry Reports',
    publishedAt: 'September 27, 2026',
    readTime: '8 min read',
    author: 'Marcus Vance',
    role: 'Supply Chain Economist (Demo Author)',
    excerpt: 'An illustrative analysis of berth turnaround cadence, transshipment buffer strategies, and multi-carrier diversification across 12 flagship global hubs.',
    image: ATLAS_IMAGES.aboutControlCenter,
    body: [
      'Resilient supply chains no longer optimize exclusively for minimum freight spend during calm weather. Leading logistics organizations maintain pre-modeled contingency lanes across multiple ports of entry and transportation modes.',
      'Our illustrative 90-day network benchmark highlights three structural shifts: higher adoption of port-to-rail intermodal transfers, automated safety-stock redistribution between neighboring regional hubs, and continuous supplier reliability scoring linked directly to purchase order commitments.',
    ],
  },
  {
    slug: 'supply-chain-xray-dependency-mapping',
    title: 'Supply Chain X-Ray: Tracing Downstream Customer Impact in Seconds',
    category: 'Technology',
    publishedAt: 'September 14, 2026',
    readTime: '4 min read',
    author: 'Elena Rostova',
    role: 'VP of Global Operations (Demo Author)',
    excerpt: 'Connecting supplier scorecards, active vessel routes, warehouse bays, and customer orders into a single inspectable dependency chain.',
    body: [
      'When a vessel encounters severe weather or a Tier-1 supplier slips a production date, account managers immediately ask one question: which customer orders are affected, and what alternatives exist?',
      'ATLAS Supply Chain X-Ray resolves the complete entity graph for any shipment—linking upstream supplier health, active transport vehicle telemetry, destination warehouse occupancy, linked customer orders, and active risk advisories in one structured view.',
    ],
  },
];

export const HELP_GUIDES: HelpGuide[] = [
  {
    id: 'help-tracking',
    category: 'Tracking',
    title: 'How to Track a Shipment Without Signing In',
    summary: 'Use any demonstration ATLAS tracking number on the public tracking portal to inspect live corridor progress and milestones.',
    steps: [
      'Navigate to Track Shipment in the public navigation bar or landing page hero.',
      'Enter a sample ID such as ATL-2026-0001 (In Transit), ATL-2026-0002 (Delayed), or ATL-2026-0003 (At Customs).',
      'Review the interactive route map, current coordinates, ETA, cargo condition, and chronological milestone timeline.',
    ],
  },
  {
    id: 'help-time-machine',
    category: 'Operations',
    title: 'Using the 24-Hour Operational Time Machine',
    summary: 'Replay simulated shipment movements across the previous 24 hours directly on the Operations Command Center map.',
    steps: [
      'Open the Operations Command Center (/app) via Explore Live Demo.',
      'Locate the Operational Time Machine control strip below the Global Operations Map.',
      'Click Play, adjust playback speed (1x, 2x, 4x), or drag the timeline scrubber between -24h and Live (0h).',
    ],
  },
  {
    id: 'help-command-palette',
    category: 'Operations',
    title: 'Navigating Faster with the Global Command Palette',
    summary: 'Jump instantly to any workspace, shipment ID, warehouse hub, or theme preference using keyboard shortcuts.',
    steps: [
      'Press Ctrl+K (Windows/Linux) or Cmd+K (macOS) anywhere inside the authenticated workspace.',
      'Type a page name (e.g. "Warehouses"), shipment ID (e.g. "ATL-2026-0004"), or warehouse code (e.g. "SIN").',
      'Use arrow keys and Enter to jump straight to the target screen or open the shipment detail drawer.',
    ],
  },
  {
    id: 'help-warehouse-twin',
    category: 'Operations',
    title: 'Inspecting Zones in the Warehouse Digital Twin',
    summary: 'Switch between 12 global hubs and inspect pallet occupancy, temperature, and SKU allocations per zone.',
    steps: [
      'Open Warehouse Management (/app/warehouses) from the sidebar.',
      'Select any regional hub (such as Rotterdam Europort or Singapore Tuas Hub) from the facility selector.',
      'Click any zone rectangle on the interactive floor plan to view its live pallet capacity, thermal state, and active tasks.',
    ],
  },
  {
    id: 'help-csv-export',
    category: 'Operations',
    title: 'Exporting Shipments & Analytics to CSV',
    summary: 'Download filtered operational tables and 90-day analytics summaries as RFC-4180 CSV files.',
    steps: [
      'Apply desired status, transport mode, or date-range filters in Shipment Management or Analytics.',
      'Click the Export CSV button in the workspace toolbar.',
      'Your browser immediately downloads a structured CSV generated from the current filtered dataset.',
    ],
  },
  {
    id: 'help-demo-auth',
    category: 'Account & Security',
    title: 'Demo Access & Local Storage Persistence',
    summary: 'Understand how ATLAS stores demo edits, created shipments, and theme settings locally in your browser.',
    steps: [
      'Click Explore Live Demo on the landing page or Login screen for instant access without registration.',
      'Demo credentials (elena.rostova@atlas-demo.io / atlas-demo-2026) are pre-filled on the Sign In screen.',
      'Theme selection, new shipments, inventory adjustments, and Kanban moves persist in browser localStorage and can be reset in Settings.',
    ],
  },
  {
    id: 'help-troubleshooting-tracking',
    category: 'Troubleshooting',
    title: 'Tracking Number Not Found',
    summary: 'Resolve format errors when testing the public shipment lookup tool.',
    steps: [
      'Ensure the tracking code follows the ATLAS demo format ATL-2026-XXXX (from ATL-2026-0001 to ATL-2026-0250).',
      'Check for accidental leading or trailing spaces; the search bar trims whitespace automatically.',
      'Click any of the clickable sample IDs directly beneath the search bar for instant demonstration results.',
    ],
  },
  {
    id: 'help-mission-control',
    category: 'Troubleshooting',
    title: 'Activating & Exiting Mission Control Mode',
    summary: 'Maximize map and telemetry visibility on large monitoring screens.',
    steps: [
      'Click the Mission Control button in the Operations Command Center header.',
      'The sidebar and peripheral controls collapse to prioritize live KPIs, the global map, and Global Pulse.',
      'Press Escape or click Exit Mission Control in the top bar to restore standard navigation.',
    ],
  },
];

export const PRICING_TIERS = [
  {
    name: 'Essential',
    audience: 'For regional operations teams',
    monthlyUsd: 1490,
    annualUsd: 1190,
    description: 'Centralized multi-modal shipment tracking, warehouse visibility, and automated alerts.',
    cta: 'Start Demo Workspace',
    featured: false,
    limits: {
      shipments: 'Up to 2,500 active shipments / mo',
      warehouses: 'Up to 4 warehouse digital twins',
      users: '15 operator seats included',
      retention: '90-day analytics & replay history',
      support: 'Business-hours technical desk',
    },
    features: [
      'Global Operations Map & live tracking',
      'Standard CSV export & shipment CRUD',
      'Public branded shipment tracking link',
      'Email & in-app exception alerts',
    ],
  },
  {
    name: 'Professional',
    audience: 'For scaling global networks',
    monthlyUsd: 3890,
    annualUsd: 3190,
    description: 'Full digital-twin warehousing, route & carbon optimization, and supplier scorecards.',
    cta: 'Request Professional Demo',
    featured: true,
    limits: {
      shipments: 'Up to 25,000 active shipments / mo',
      warehouses: 'Up to 20 warehouse digital twins',
      users: '75 operator seats included',
      retention: '24-month analytics & replay history',
      support: '24/7 priority operations engineering',
    },
    features: [
      'Everything in Essential',
      'Operational Time Machine & Supply Chain X-Ray',
      'Deterministic Route & Carbon Intelligence',
      'Kanban Order Fulfillment & Inventory Aging',
      'ATLAS Intelligence operational copilot',
    ],
  },
  {
    name: 'Enterprise',
    audience: 'For multinational supply chains',
    monthlyUsd: null,
    annualUsd: null,
    description: 'Custom ERP/WMS connectors, dedicated mission-control deployments, and bespoke SLAs.',
    cta: 'Contact Enterprise Sales',
    featured: false,
    limits: {
      shipments: 'Unlimited active shipments',
      warehouses: 'Unlimited global facilities & zones',
      users: 'Unlimited seats with granular RBAC',
      retention: 'Custom archival & audit compliance',
      support: 'Dedicated solutions architect & SLA',
    },
    features: [
      'Everything in Professional',
      'Custom SAP, Oracle & EDI integration mesh',
      'Mission Control wallboard deployment kit',
      'Multi-tier supplier risk & mitigation workflows',
      'Dedicated security review & SSO federation',
    ],
  },
];

export const LANDING_FAQS = [
  {
    q: 'Is the data shown in ATLAS live production data?',
    a: 'No. ATLAS is a frontend demonstration showcase powered by deterministic, interconnected local datasets (250 shipments, 12 global warehouses, 80 fleet vehicles, 500 inventory SKUs, and 90 days of analytics) so you can test every workflow safely without a backend.',
  },
  {
    q: 'Can visitors explore the full operations platform without creating an account?',
    a: 'Yes. Click Explore Demo or Launch Platform anywhere on the site to enter the Operations Command Center immediately with pre-configured demonstration data and full CRUD interactivity.',
  },
  {
    q: 'Which transportation modes does ATLAS support?',
    a: 'ATLAS unifies Ocean Freight, Air Cargo, Road Transportation, and Intermodal Rail corridors in a single operational view, including mode-specific cost, transit duration, and carbon emission calculations.',
  },
  {
    q: 'How does the Warehouse Digital Twin work?',
    a: 'Each of the 12 simulated warehouses renders an interactive SVG floor plan displaying receiving docks, high-bay storage, cold-chain vaults, bonded areas, and dispatch staging with live occupancy heatmaps and clickable zone inspection.',
  },
  {
    q: 'Are changes made during my session preserved?',
    a: 'Yes. Theme selection, newly created shipments, inventory stock adjustments, Kanban order moves, purchase orders, and acknowledged incidents are stored in browser localStorage and can be reset anytime from Settings.',
  },
];
