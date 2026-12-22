import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AppRoutes } from '../App';
import { DataSourceProvider } from '../app/DataSourceContext';
import { createFixtureDataSource } from '../lib/dataSource';
import { clearResourceCache } from '../hooks/useResource';
import { languageStore } from '../hooks/useLanguagePreference';
import { applyProgress, emptyProgress, readGuestProgress } from '../lib/indiaProgress';
import { asOfText } from '../components/india/FactRow';
import HubVisual from '../components/india/visuals/HubVisual';
import { highlightParts } from '../components/topic-hub/Localized';
import IndiaMapVisual, { projector } from '../components/india/visuals/IndiaMapVisual';
import SourceList from '../components/india/SourceList';
import { indiaApi } from '../lib/indiaSource';

const t = (en, bn) => ({ en, bn });
const section = (id, extra = {}) => ({
  id,
  group: 'land',
  emoji: '🗺️',
  title: t(`Section ${id}`, `বিভাগ ${id}`),
  blurb: t('About', 'বিষয়ে'),
  kinds: ['state', 'union_territory'],
  book: { book: 'geography', chapters: ['GEO-01'] },
  practice: { topic: 'geography', subtopic: 'states_capitals' },
  entityCount: 0,
  live: false,
  ...extra,
});
const HUB = {
  groups: [{ id: 'land', title: t('Land and nature', 'ভূগোল ও প্রকৃতি') }],
  sections: [section('states', { title: t('States and Union Territories', 'রাজ্য ও কেন্দ্রশাসিত অঞ্চল'), entityCount: 2, live: true }), section('rivers', { title: t('Rivers', 'নদী ও জলসম্পদ') })],
  totals: { sections: 2, live: 1, entities: 2 },
};
const ENTITIES = [
  { id: 'odisha', kind: 'state', name: { bn: 'ওড়িশা', en: 'Odisha' }, summary: { bn: 'পূর্ব উপকূলের রাজ্য' }, tags: [], map: null },
  { id: 'west_bengal', kind: 'state', name: { bn: 'পশ্চিমবঙ্গ', en: 'West Bengal' }, summary: { bn: 'হিমালয় থেকে সাগর' }, tags: [], map: null },
];
const ENTITY = {
  section: { id: 'states', emoji: '🗺️', title: t('States', 'রাজ্য ও কেন্দ্রশাসিত অঞ্চল') },
  entity: {
    ...ENTITIES[1],
    groups: [
      {
        id: 'basic',
        title: { bn: 'মৌলিক তথ্য', en: 'Basic information' },
        items: [
          { id: 'capital', level: 1, label: { bn: 'রাজধানী' }, value: { bn: 'কলকাতা' }, note: null, claims: ['c01'], asOf: null, figureStatus: null, reviewBy: null },
          { id: 'population', level: 2, label: { bn: 'জনসংখ্যা' }, value: { bn: '৯,১২,৭৬,১১৫' }, note: null, claims: ['c02'], asOf: '2011', figureStatus: 'final', reviewBy: '2027-12-31' },
          { id: 'formation', level: 3, label: { bn: 'গঠনের ইতিহাস' }, value: { bn: 'বিশদ ইতিহাস' }, note: null, claims: ['c01'], asOf: null, figureStatus: null, reviewBy: null },
        ],
      },
      { id: 'geography', title: { bn: 'ভূগোল' }, items: [{ id: 'rivers', level: 1, label: { bn: 'প্রধান নদী' }, value: { bn: 'গঙ্গা, দামোদর' }, note: null, claims: ['c02'], asOf: null, figureStatus: null, reviewBy: null }] },
    ],
    exam: { traps: [{ bn: 'রাজধানী আর বড় শহর এক নয়' }], memory: null, quick: [{ bn: 'রাজধানী কলকাতা' }] },
    claims: [
      { id: 'c01', source: 's1', page: 'p. 1', quote: 'Kolkata is the capital.' },
      { id: 'c02', source: 's2', page: null, quote: 'Population 91,276,115.' },
    ],
    sources: [
      { id: 's1', title: 'About West Bengal', publisher: 'Govt of West Bengal', publisherType: 'OFFICIAL', url: 'https://wb.gov.in/about', accessedAt: '2026-12-22' },
      { id: 's2', title: 'Census 2011', publisher: 'Census of India', publisherType: 'OFFICIAL', url: 'https://censusindia.gov.in/x', accessedAt: '2026-12-22' },
    ],
    verification: { status: 'VERIFIED', verifiedAt: '2026-12-22' },
    bengaliReview: 'PENDING',
    practice: { topic: 'geography', subtopic: 'states_capitals' },
  },
  links: { book: [{ book: 'geography', chapter: 'GEO-11', section: 'location', title: 'পশ্চিমবঙ্গ: অবস্থান' }], facts: [] },
  neighbours: { prev: { id: 'odisha', name: { bn: 'ওড়িশা', en: 'Odisha' } }, next: null },
};

function stubSource(overrides = {}) {
  return {
    ...createFixtureDataSource({ latencyMs: 0 }),
    getIndiaHub: vi.fn(async () => HUB),
    getIndiaSection: vi.fn(async (id) => (id === 'states'
      ? { section: HUB.sections[0], entities: ENTITIES }
      : { section: HUB.sections[1], entities: [] })),
    getIndiaEntity: vi.fn(async () => ENTITY),
    getIndiaProgress: vi.fn(async () => emptyProgress()),
    saveIndiaProgress: vi.fn(async () => emptyProgress()),
    getGkCards: vi.fn(async () => ({ signedIn: false, sections: [], cards: [] })),
    ...overrides,
  };
}

function renderAt(path, source = stubSource()) {
  const user = userEvent.setup();
  render(
    <DataSourceProvider source={source}>
      <MemoryRouter initialEntries={[path]}>
        <AppRoutes />
      </MemoryRouter>
    </DataSourceProvider>,
  );
  return { user, source };
}

beforeEach(() => {
  clearResourceCache();
  localStorage.clear();
  languageStore.set('bn');
});

describe('India Knowledge Hub', () => {
  it('/learn/gk/india opens the hub, not a GK card page (static route outranks :chapter)', async () => {
    renderAt('/learn/gk/india');
    expect(await screen.findByRole('heading', { level: 1, name: /ভারত জানো/ })).toBeInTheDocument();
    expect(await screen.findByRole('link', { name: /রাজ্য ও কেন্দ্রশাসিত অঞ্চল/ })).toHaveAttribute('href', '/learn/gk/india/states');
    expect(screen.getAllByText('শীঘ্রই আসছে').length).toBeGreaterThan(0);
  });

  it('the GK page has a third tab, kept in the URL as ?view=india', async () => {
    const { user } = renderAt('/learn/gk');
    const tab = await screen.findByRole('tab', { name: /ভারত জানো/ });
    await user.click(tab);
    expect(tab).toHaveAttribute('aria-selected', 'true');
    const panel = screen.getByRole('tabpanel');
    expect(await within(panel).findByRole('link', { name: /পুরো ভারত জানো দেখো/ })).toHaveAttribute('href', '/learn/gk/india');
  });

  it('a section lists its topics with search; an empty section points to the book and practice', async () => {
    const { user } = renderAt('/learn/gk/india/states');
    expect(await screen.findByRole('link', { name: /পশ্চিমবঙ্গ/ })).toHaveAttribute('href', '/learn/gk/india/states/west-bengal');
    await user.type(screen.getByRole('searchbox'), 'odi');
    expect(screen.queryByRole('link', { name: /পশ্চিমবঙ্গ/ })).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: /ওড়িশা/ })).toBeInTheDocument();
  });

  it('an empty section says it is being written and links to reading and practice', async () => {
    renderAt('/learn/gk/india/rivers');
    expect(await screen.findByText('এই বিভাগটি লেখা চলছে')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /বইয়ে পড়ো/ })).toHaveAttribute('href', '/learn/gk/geography/book/GEO-01');
    expect(screen.getByRole('link', { name: /অনুশীলন করো/ })).toHaveAttribute('href', '/learn/gk/geography');
  });

  it('an entity page: levels filter facts, open/close all, numbered sources with quotes, studied is saved for guests', async () => {
    const { user, source } = renderAt('/learn/gk/india/states/west-bengal');
    expect(await screen.findByRole('heading', { level: 1, name: /পশ্চিমবঙ্গ/ })).toBeInTheDocument();
    expect(source.getIndiaEntity).toHaveBeenCalledWith('states', 'west_bengal');

    // Level 2 (default): basic + exam facts; the advanced one is hidden.
    expect(screen.getByText('কলকাতা')).toBeInTheDocument();
    expect(screen.getByText('২০১১ অনুযায়ী')).toBeInTheDocument();
    expect(screen.queryByText('বিশদ ইতিহাস')).not.toBeInTheDocument();
    await user.click(screen.getByRole('radio', { name: /গভীরে/ }));
    expect(screen.getByText('বিশদ ইতিহাস')).toBeInTheDocument();

    // First group open, the second closed; "open all" opens both.
    const geo = screen.getByRole('button', { name: /ভূগোল/ });
    expect(geo).toHaveAttribute('aria-expanded', 'false');
    await user.click(screen.getByRole('button', { name: /সব খোলো/ }));
    expect(geo).toHaveAttribute('aria-expanded', 'true');
    await user.click(screen.getByRole('button', { name: /সব বন্ধ করো/ }));
    expect(screen.getByRole('button', { name: /মৌলিক তথ্য/ })).toHaveAttribute('aria-expanded', 'false');

    // Source numbers link to the list, which shows the quote. The list starts closed; a source number opens it.
    const sourceList = screen.getByRole('heading', { name: /উৎস/ }).closest('details');
    expect(sourceList).not.toHaveAttribute('open');
    const ref = screen.getAllByRole('link', { name: 'Source 1' })[0];
    expect(ref).toHaveAttribute('href', '#src-s1');
    await user.click(ref);
    expect(sourceList).toHaveAttribute('open');
    expect(window.location.hash).toBe(''); // a reload shows the list closed again
    expect(screen.getByText(/Kolkata is the capital\./)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'About West Bengal' })).toHaveAttribute('href', 'https://wb.gov.in/about');

    // Exam corner, links, neighbours.
    expect(screen.getByText('রাজধানী আর বড় শহর এক নয়')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /পশ্চিমবঙ্গ: অবস্থান/ })).toHaveAttribute('href', '/learn/gk/geography/book/GEO-11#sec-location');
    expect(screen.getByRole('link', { name: /ওড়িশা/ })).toHaveAttribute('href', '/learn/gk/india/states/odisha');

    // Guest: studied + last viewed kept in the browser, nothing sent to the server.
    await user.click(screen.getByRole('button', { name: /Mark as studied/ }));
    expect(screen.getByRole('button', { name: /পড়া হয়েছে ✓/ })).toHaveAttribute('aria-pressed', 'true');
    const saved = readGuestProgress();
    expect(saved.entities['states:west_bengal'].studiedAt).toBeTruthy();
    expect(saved.last.entity).toBe('west_bengal');
    expect(source.saveIndiaProgress).not.toHaveBeenCalled();
  });

  it('progress helpers mirror the server: counts, unmark, last viewed; data-year labels read naturally', () => {
    let p = applyProgress(emptyProgress(), 'states', 'goa', { studied: true, bookmarked: true }, 'T1');
    expect(p.counts).toEqual({ studied: 1, bookmarked: 1 });
    p = applyProgress(p, 'states', 'goa', { studied: false, viewed: true }, 'T2');
    expect(p.counts).toEqual({ studied: 0, bookmarked: 1 });
    expect(p.last).toEqual({ section: 'states', entity: 'goa', at: 'T2' });
    expect(asOfText('FY2024-25')).toEqual({ en: 'FY 2024-25', bn: 'অর্থবর্ষ ২০২৪-২৫' });
    expect(asOfText('2026-12-22')).toEqual({ en: 'as of 22-12-2026', bn: '২২-১২-২০২৬ অনুযায়ী' });
  });

  it('group pictures are drawn from the data: every label from the content, alt text for screen readers, unknown types draw nothing', () => {
    const b = (bn) => ({ bn });
    const types = {
      zones: { north: b('কাশ্মীর'), south: b('কন্যাকুমারী'), mainland: b('মূল ভূখণ্ড'), limit: b('দক্ষিণ সীমা'), line: b('কর্কটক্রান্তি রেখা'), upper: b('উপক্রান্তীয়'), lower: b('ক্রান্তীয় মণ্ডল') },
      extent: { north: b('উ'), south: b('দ'), east: b('পূ'), west: b('প'), ns: b('৩,২১৪ কিমি'), ew: b('২,৯৩৩ কিমি'), note: b('৩০°'), share: b('২.৪%'), rank_text: b('সপ্তম'), ns_km: 3214, ew_km: 2933, share_percent: 2.4, rank: 7 },
      clocks: { from_label: b('গ্রিনিচ'), from_time: '06:30', from_text: b('সকাল ৬:৩০'), to_label: b('ভারত'), to_time: '12:00', to_text: b('দুপুর ১২:০০'), diff: b('+৫:৩০'), ruler_start: b('০°'), ruler_end: b('৮২°৩০´ পূ'), ruler_step: b('৭°৩০´ × ১১'), steps: 11 },
      compass: { centre: b('ভারত'), n: b('হিমালয়'), nw: b('হিন্দুকুশ ও\nসুলেমান'), ne: b('পূর্বাচল'), s: b('ভারত মহাসাগর'), se: b('শ্রীলঙ্কা'), sw: b('মালদ্বীপ'), gap: b('পক প্রণালী') },
    };
    for (const [type, data] of Object.entries(types)) {
      const { container, unmount } = render(<HubVisual visual={{ type, data, claims: ['c01'], alt: b(`ছবি: ${type}`), caption: b('নকশা, মানচিত্র নয়') }} sourceNumbers={[{ id: 's1', n: 1 }]} />);
      expect(container.querySelector('svg')).toBeInTheDocument();
      for (const v of Object.values(data)) if (v?.bn) expect(container.querySelector('svg').textContent).toContain(v.bn.split('\n')[0]);
      expect(screen.getByText(`ছবি: ${type}`)).toHaveClass('sr-only');
      expect(screen.getByRole('link', { name: 'Source 1' })).toHaveAttribute('href', '#src-s1');
      unmount();
    }
    const { container } = render(<HubVisual visual={{ type: 'hologram', data: {}, claims: ['c01'], alt: b('ছবি') }} />);
    expect(container).toBeEmptyDOMElement();
    // Multi-line labels become separate lines (tspans).
    render(<HubVisual visual={{ type: 'compass', data: types.compass, claims: ['c01'], alt: b('ছবি') }} />);
    expect(screen.getAllByText('সুলেমান').some((el) => el.tagName.toLowerCase() === 'tspan')).toBe(true);
  });

  it('bar charts: one bar per row, the old figure struck through, starred rows', () => {
    const b = (bn) => ({ bn });
    const data = {
      unit: b('কিলোমিটার'), now_label: b('নতুন হিসেব'), before_label: b('পুরোনো হিসেব'),
      rows: [
        { label: b('গুজরাত'), value: 2340.62, value_text: b('২,৩৪০.৬২ কিমি'), before: 1214.7, before_text: b('আগে ১,২১৪.৭'), mark: true },
        { label: b('দমন ও দিউ'), value: 54.38, value_text: b('৫৪.৩৮ কিমি') },
      ],
    };
    render(<HubVisual visual={{ type: 'bars', data, claims: ['c01'], alt: b('ছবি: উপকূল') }} />);
    expect(screen.getByText('২,৩৪০.৬২ কিমি')).toBeInTheDocument();
    expect(screen.getByText('আগে ১,২১৪.৭')).toHaveClass('line-through');
    expect(screen.getByText('নতুন হিসেব')).toBeInTheDocument();
    expect(screen.getByText('গুজরাত').closest('li').textContent).toContain('★');
    expect(screen.getByText('দমন ও দিউ').closest('li').textContent).not.toContain('★');
  });

  it('the India map: coloured states with their names, lines labelled short on the map and in full in the legend', async () => {
    const b = (bn) => ({ bn });
    const projection = { lat1: 12, lat2: 32, lat0: 22, lon0: 82.5, n: 0.37, F: 2.6, rho0: 6.3, scale: 100, x0: -0.3, y0: 0.4 };
    const map = {
      width: 600, height: 700, projection, frame: { west: 65.5, east: 99.5, south: 5, north: 38.2 },
      india: 'M10,10 L590,10 L590,690Z', land: 'M0,0Z',
      neighbours: [{ id: 'nepal', name: b('নেপাল'), d: 'M1,1Z', label: [300, 200] }],
      seas: [{ id: 'bay_of_bengal', name: b('বঙ্গোপসাগর'), label: [400, 500] }],
      states: [
        { id: 'gujarat', name: b('গুজরাত'), d: 'M5,5Z', label: [50, 300] },
        { id: 'ladakh', name: b('লাদাখ'), d: 'M6,6Z', label: [150, 60], stroke: false },
      ],
    };
    const data = {
      highlight: [{ label: b('কর্কটক্রান্তি যায়: ৮টি রাজ্য'), states: ['gujarat'], tone: 'amber' }],
      lines: [{ lat: 23.5, label: b('কর্কটক্রান্তি ২৩°৩০´ উ'), short: b('২৩°৩০´ উ') }],
      points: [{ lat: 25.15, lon: 82.57, label: b('মির্জাপুর') }],
    };
    const { container, unmount } = render(<IndiaMapVisual data={data} map={map} />);
    const svg = container.querySelector('svg');
    expect(svg.textContent).toContain('গুজরাত');
    expect(svg.textContent).not.toContain('লাদাখ'); // only coloured states are named
    expect(svg.textContent).toContain('২৩°৩০´ উ');
    expect(svg.textContent).not.toContain('কর্কটক্রান্তি ২৩°৩০´ উ');
    expect(svg.textContent).toContain('মির্জাপুর');
    expect(svg.textContent).toContain('নেপাল');
    expect(screen.getByText('কর্কটক্রান্তি ২৩°৩০´ উ')).toBeInTheDocument(); // legend
    expect(screen.getByText('কর্কটক্রান্তি যায়: ৮টি রাজ্য')).toBeInTheDocument();
    unmount();
    // The same projection as the backend's build: the standard meridian is a vertical line.
    const p = projector(projection);
    expect(p(82.5, 10)[0]).toBeCloseTo(p(82.5, 35)[0], 6);
    // Without a map passed in, it is fetched once from the API.
    const spy = vi.spyOn(indiaApi, 'getIndiaMap').mockResolvedValue(map);
    render(<HubVisual visual={{ type: 'india_map', data, claims: ['c01'], alt: b('ছবি: মানচিত্র') }} />);
    expect(await screen.findByText('মির্জাপুর')).toBeInTheDocument();
    expect(spy).toHaveBeenCalledTimes(1);
    spy.mockRestore();
  });

  it('a fact measured on the map is listed under the map source as a sentence, not as a quote', () => {
    render(
      <SourceList
        sources={[{ id: 'map', title: 'ভারত জানো-র মানচিত্র', publisher: 'Natural Earth', publisherType: 'MAP', url: 'https://www.naturalearthdata.com/about/terms-of-use/', accessedAt: '2026-12-22' }]}
        claims={[{ id: 'c22', source: 'map', page: null, quote: null, measured: { bn: '২৩°৩০´ উত্তর অক্ষাংশ রেখা মানচিত্রে যে ৮টি রাজ্যের ওপর দিয়ে গেছে: গুজরাত' } }]}
      />,
    );
    const sentence = screen.getByText(/৮টি রাজ্যের ওপর দিয়ে গেছে/);
    expect(sentence.closest('blockquote')).toBeNull();
    expect(sentence.closest('p').textContent).toContain('📏');
  });

  it('numbers in fact values are highlighted, including angles and hours/minutes', () => {
    const marked = (text) => highlightParts(text, []).filter(([, k]) => k).map(([x]) => x);
    expect(marked('৮২°৩০´ পূর্ব; ৬°৪৫´ উত্তর')).toEqual(['৮২°৩০´', '৬°৪৫´']);
    expect(marked('গ্রিনিচ গড় সময়ের চেয়ে ৫ ঘণ্টা ৩০ মিনিট এগিয়ে')).toEqual(['৫ ঘণ্টা', '৩০ মিনিট']);
    expect(marked('৩.২৮ মিলিয়ন বর্গ কিমি, ২.৪ শতাংশ')).toEqual(['৩.২৮', '২.৪ শতাংশ']);
  });
});
