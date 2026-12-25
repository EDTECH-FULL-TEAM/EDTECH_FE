/** An icon and a colour for each GK subtopic code, so topic grids read at a glance. */
const ICONS = {
  // indian_history
  prehistoric: '🏹', ivc: '🏺', vedic: '📜', buddhism_jainism: '☸️', mahajanapadas: '🏰', maurya_gupta: '🦁',
  post_maurya_sangam: '🐘', early_medieval: '🛕', marathas: '⚔️', regional_18c: '🗺️', sultanate: '🕌', mughal: '👑',
  vijayanagara: '🏯', bhakti_sufi: '🪔', company_rule: '🚢', peasant_tribal: '🌾', revolt_1857: '🔥',
  reform_movements: '📖', inc: '🏛️', revolutionaries: '✊', freedom_movement: '🕊️', acts_policies: '⚖️',
  // indian_gk
  national_symbols: '🐅', important_firsts: '🥇', states_capitals: '📍', union_territories: '🗾', institutions_hq: '🏢',
  national_parks_dams: '🏞️', misc: '✨', mixed: '🎲',
  // west_bengal_gk
  history: '📜', districts_admin: '🗂️', geography_rivers: '🌊', state_symbols: '🐟', personalities: '👤',
  renaissance: '💡', literature_culture: '✍️', festivals_folk: '🎉', heritage_tourism: '🏛️', economy_industry: '🏭',
  government_institutions: '🏢', schemes: '📋', sports: '⚽', firsts: '🥇',
  // geography
  physical_india: '⛰️', physical_geography: '🌍', rivers: '🌊', mountains_plateaus: '🏔️', climate_soil: '🌦️',
  agriculture: '🌾', minerals_resources: '⛏️', parks_sanctuaries: '🦌', dams_projects: '🚧', world_geography: '🌐',
  world_features: '🗻', west_bengal_geography: '🧭', transport_population: '🚆',
  // general_science
  physics_units: '📏', physics_mechanics: '⚙️', physics_heat_light_sound: '💡', physics_electricity: '⚡',
  physics_modern: '⚛️', discoveries: '🔭', chemistry_matter: '🧪', chemistry_acids_bases: '🧫', chemistry_metals: '🔩',
  chemistry_everyday: '🧴', biology_human_body: '❤️', biology_nutrition: '🥗', biology_diseases: '🦠',
  biology_plants_animals: '🌿', biology_cell_genetics: '🧬',
  // polity
  preamble: '📜', union_citizenship: '🆔', fundamental_rights: '🛡️', dpsp_duties: '🧭', union_executive: '🏛️',
  parliament: '🏛️', judiciary: '⚖️', constitutional_bodies: '🏢', federalism_emergency: '🚨', elections: '🗳️',
  state_govt: '🏙️', amendments: '✏️', schedules_articles: '📑', panchayati_raj: '🏘️',
  // economy
  basics: '📊', rbi_banking: '🏦', banking_operations: '💳', inflation_income: '📈', budget_tax: '🧾',
  plans_reforms: '📝', poverty_development: '🤝', external_sector: '🚢', agri_industry: '🏭', financial_institutions: '🏦',
  // current_affairs
  national: '📰', international: '🌐', economy_banking: '💹', awards: '🏆', appointments: '👔', sci_tech: '🚀',
  days_themes: '📅', reports_indexes: '📊', summits: '🤝', west_bengal: '🐯',
  // computer_awareness
  hardware: '🖥️', software: '💾', internet: '🌐', ms_office: '📄', abbreviations: '🔤', security: '🔒',
  // environment
  ecosystems: '🌳', biodiversity: '🦋', pollution: '🏭', climate_change: '🌡️', conventions: '🤝', protected_areas: '🦌',
  energy: '🔋',
  // art_culture
  dance: '💃', music: '🎵', painting: '🎨', architecture: '🏛️', festivals: '🎉', unesco_sites: '🏯',
  // static_gk
  books_authors: '📚', awards_honours: '🏅', sports_games: '🏏', important_days: '📅', international_orgs: '🌐',
  countries_capitals: '🗺️', census_statistics: '📊',
  // important_days
  january: '❄️', february: '💝', march: '🌸', april: '🌷', may: '☀️', june: '🌦️', july: '🌧️', august: '🎆',
  september: '🍂', october: '🪔', november: '🍁', december: '🎄',
  // organisations
  un_system: '🌍', financial_bodies: '💰', global_groups: '🌐', indian_bodies: '🏢', current_heads: '👔',
  // industrial_safety
  factory_safety: '🦺', occupational_health: '🩺', fire_safety: '🧯', electrical_safety: '⚡', pollution_control: '♻️',
  chemical_safety: '☣️',
  // wb_industry
  industrial_roots: '🏗️', msme_sector: '🧵', industrial_policy: '📋', industrial_areas: '🏭', key_industries: '⚙️',
  support_schemes: '🤝',
};

/** Literal class strings (Tailwind only keeps classes it can see in source). */
export const TONES = [
  { icon: 'bg-linear-to-br from-indigo-500 to-violet-500', tile: 'from-indigo-50 ring-indigo-100 hover:ring-indigo-300 dark:from-indigo-500/10 dark:ring-indigo-500/20', pill: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300' },
  { icon: 'bg-linear-to-br from-rose-500 to-pink-500', tile: 'from-rose-50 ring-rose-100 hover:ring-rose-300 dark:from-rose-500/10 dark:ring-rose-500/20', pill: 'bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300' },
  { icon: 'bg-linear-to-br from-amber-500 to-orange-500', tile: 'from-amber-50 ring-amber-100 hover:ring-amber-300 dark:from-amber-500/10 dark:ring-amber-500/20', pill: 'bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300' },
  { icon: 'bg-linear-to-br from-emerald-500 to-teal-500', tile: 'from-emerald-50 ring-emerald-100 hover:ring-emerald-300 dark:from-emerald-500/10 dark:ring-emerald-500/20', pill: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300' },
  { icon: 'bg-linear-to-br from-sky-500 to-cyan-500', tile: 'from-sky-50 ring-sky-100 hover:ring-sky-300 dark:from-sky-500/10 dark:ring-sky-500/20', pill: 'bg-sky-100 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300' },
  { icon: 'bg-linear-to-br from-fuchsia-500 to-purple-500', tile: 'from-fuchsia-50 ring-fuchsia-100 hover:ring-fuchsia-300 dark:from-fuchsia-500/10 dark:ring-fuchsia-500/20', pill: 'bg-fuchsia-100 text-fuchsia-700 dark:bg-fuchsia-500/15 dark:text-fuchsia-300' },
  { icon: 'bg-linear-to-br from-lime-500 to-green-600', tile: 'from-lime-50 ring-lime-100 hover:ring-lime-300 dark:from-lime-500/10 dark:ring-lime-500/20', pill: 'bg-lime-100 text-lime-800 dark:bg-lime-500/15 dark:text-lime-300' },
  { icon: 'bg-linear-to-br from-orange-500 to-red-500', tile: 'from-orange-50 ring-orange-100 hover:ring-orange-300 dark:from-orange-500/10 dark:ring-orange-500/20', pill: 'bg-orange-100 text-orange-800 dark:bg-orange-500/15 dark:text-orange-300' },
];

/** Icon for a subtopic code, or the fallback (usually the card's own emoji). */
export function subtopicIcon(code, fallback = '📘') {
  return ICONS[code] || fallback;
}

/** Colour set for the n-th tile in a grid; neighbours always differ. */
export function toneAt(i) {
  return TONES[((i % TONES.length) + TONES.length) % TONES.length];
}

/** Icons for the parts of each study book's contents. */
const PART_ICONS = {
  performing: '💃', visual_heritage: '🏛️', living: '🎉',
  foundations: '📊', banking_finance: '🏦', sectors: '🏭',
  ecology: '🌳', threats: '⚠️', protection: '🛡️',
  india_land: '⛰️', india_resources: '⛏️', west_bengal: '🐯', earth_world: '🌍',
  intro: '🧭', ancient: '🏺', medieval: '🕌', modern_company: '🚢', modern_national: '🕊️', post_independence: '🏛️',
  q1: '❄️', q2: '☀️', q3: '🌧️', q4: '🪔', mixed: '🎲',
  symbols_firsts: '🐅', india_map: '🗺️', institutions: '🏢',
  workplace: '🦺', hazards_environment: '☣️',
  world: '🌐', india: '🏢', heads_mixed: '👔',
  foundation: '📜', rights_duties: '🛡️', union_govt: '🏛️', judiciary: '⚖️', state_federal: '🏙️', bodies_elections_local: '🗳️',
  revision: '🔁', physics: '⚛️', chemistry: '🧪', biology: '🧬', general: '🔬',
  knowledge: '📚', world_sport: '🏆', links: '🔗',
  heritage: '🏗️', present: '🏭', policy_support: '📋',
};

export function partIcon(code, fallback = '📘') {
  return PART_ICONS[code] || fallback;
}
