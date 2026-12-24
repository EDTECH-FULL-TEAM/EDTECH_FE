import { waitFor, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AppRoutes } from '../App';
import { DataSourceProvider } from '../app/DataSourceContext';
import { createFixtureDataSource } from '../lib/dataSource';
import { clearResourceCache } from '../hooks/useResource';
import { languageStore } from '../hooks/useLanguagePreference';
import { applyProgress, emptyProgress, readGuestProgress, revisionList } from '../lib/indiaProgress';
import { asOfText } from '../components/india/FactRow';
import MapQuiz from '../components/india/MapQuiz';
import HubVisual from '../components/india/visuals/HubVisual';
import { highlightParts } from '../components/topic-hub/Localized';
import IndiaMapVisual, { projector } from '../components/india/visuals/IndiaMapVisual';
import SourceList from '../components/india/SourceList';
import VisualFlashcards from '../components/india/VisualFlashcards';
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
    asked: [{
      id: 'wbcs-prelims-2022#41', exam: 'WBCS (Exe.) Prelims', year: 2022, no: 41,
      question: { bn: 'পশ্চিমবঙ্গের রাজধানী কোনটি?', en: 'Which is the capital of West Bengal?' },
      options: [{ id: 'A', text: { bn: 'শিলিগুড়ি', en: 'Siliguri' } }, { id: 'B', text: { bn: 'কলকাতা শহর', en: 'Kolkata city' } }],
      answer: 'B', explanation: { bn: 'রাজধানী কলকাতা।', en: 'Kolkata is the capital.' },
      paperUrl: 'https://wbpsc.gov.in/p.pdf', answerKeyUrl: 'https://psc.wb.gov.in/k.pdf',
    }],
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

  it('the hub home shows today\'s fact, a numbered start-here list and section cover photos', async () => {
    const cover = { src: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/ab/X.jpg/960px-X.jpg', page: 'https://commons.wikimedia.org/wiki/File:X.jpg', alt: { bn: 'ছবি' }, caption: { bn: 'ছবি' }, credit: 'A', license: 'CC0' };
    const hub = {
      ...HUB,
      sections: [{ ...HUB.sections[0], cover }, HUB.sections[1]],
      startHere: [
        { section: 'states', id: 'west_bengal', name: { bn: 'পশ্চিমবঙ্গ', en: 'West Bengal' }, emoji: '🗺️', image: cover },
        { section: 'states', id: 'odisha', name: { bn: 'ওড়িশা', en: 'Odisha' }, emoji: '🗺️' },
      ],
      today: { section: 'states', emoji: '🗺️', entity: 'west_bengal', entityName: { bn: 'পশ্চিমবঙ্গ' }, label: { bn: 'রাজধানী' }, value: { bn: 'কলকাতা' } },
    };
    renderAt('/learn/gk/india', stubSource({ getIndiaHub: vi.fn(async () => hub) }));
    const today = await screen.findByRole('region', { name: /আজকের ভারত-তথ্য/ });
    expect(within(today).getByText('কলকাতা')).toBeInTheDocument();
    expect(within(today).getByRole('link')).toHaveAttribute('href', '/learn/gk/india/states/west-bengal');
    const start = screen.getByRole('region', { name: /এখান থেকে শুরু করো/ });
    const items = within(start).getAllByRole('listitem');
    expect(items).toHaveLength(2);
    expect(within(items[1]).getByText('2')).toBeInTheDocument();
    expect(within(items[1]).getByRole('link')).toHaveAttribute('href', '/learn/gk/india/states/odisha');
    // The states tile carries its cover photo; the rivers tile (no photos yet) does not.
    expect(document.querySelectorAll(`a[href="/learn/gk/india/states"] img[src="${cover.src}"]`)).toHaveLength(1);
    expect(document.querySelector('a[href="/learn/gk/india/rivers"] img')).toBeNull();
  });

  it('the hub home map: tap a state to see its capital and open its page; layer shortcuts open the interactive map', async () => {
    const map = {
      width: 40, height: 20, land: 'M0,0Z', india: 'M0,0 L40,0 L40,20 L0,20 Z', neighbours: [], seas: [],
      states: [
        { id: 'west_bengal', name: t('West Bengal', 'পশ্চিমবঙ্গ'), d: 'M0,0 L9,0 L9,9 L0,9 Z', label: [4, 4] },
        { id: 'odisha', name: t('Odisha', 'ওড়িশা'), d: 'M10,0 L19,0 L19,9 L10,9 Z', label: [14, 4] },
      ],
    };
    const entities = [
      { id: 'west_bengal', kind: 'state', name: map.states[0].name, capital: t('Kolkata', 'কলকাতা') },
      { id: 'odisha', kind: 'state', name: map.states[1].name, capital: t('Bhubaneswar', 'ভুবনেশ্বর') },
    ];
    const { user } = renderAt('/learn/gk/india', stubSource({
      getIndiaMap: vi.fn(async () => map),
      getIndiaSection: vi.fn(async () => ({ section: HUB.sections[0], entities })),
    }));
    const odisha = await screen.findByRole('button', { name: 'ওড়িশা' });
    await user.click(odisha);
    expect(odisha).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText('ভুবনেশ্বর')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /পুরো পরিচিতি/ })).toHaveAttribute('href', '/learn/gk/india/states/odisha');
    expect(screen.getByRole('link', { name: /প্রধান নদী/ }).getAttribute('href')).toBe('/learn/gk/india/map?layer=rivers');
  });

  it('the hub home searches every page and shows the fact that matched', async () => {
    const searchIndia = vi.fn(async (q) => ({
      query: q,
      results: [{
        section: 'rivers', emoji: '🌊', sectionTitle: { bn: 'নদী', en: 'Rivers' }, id: 'ganga_system',
        name: { bn: 'গঙ্গা নদীপ্রণালী', en: 'The Ganga system' },
        fact: { label: { bn: 'ফরাক্কা ব্যারেজ' }, value: { bn: '১৯৭৫-এ চালু' } },
      }],
    }));
    const { user } = renderAt('/learn/gk/india', stubSource({ searchIndia }));
    await user.type(await screen.findByRole('searchbox', { name: /পুরো ভারত জানো-তে খোঁজো/ }), 'farakka');
    const link = await screen.findByRole('link', { name: /গঙ্গা নদীপ্রণালী/ });
    expect(link).toHaveAttribute('href', '/learn/gk/india/rivers/ganga-system');
    expect(within(link).getByText('ফরাক্কা ব্যারেজ')).toBeInTheDocument();
    expect(searchIndia).toHaveBeenLastCalledWith('farakka');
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

  it('wildlife section cards show their own image and Commons attribution', async () => {
    const image = {
      src: 'https://upload.wikimedia.org/wikipedia/commons/f/fe/Beauty_of_Kaziranga_National_Park.jpg',
      page: 'https://commons.wikimedia.org/wiki/File:Beauty_of_Kaziranga_National_Park.jpg',
      alt: t('One-horned rhinoceros in Kaziranga', 'কাজিরাঙ্গায় একশৃঙ্গ গন্ডার'),
      caption: t('A rhino at Kaziranga National Park', 'কাজিরাঙ্গা জাতীয় উদ্যানে গন্ডার'),
      credit: 'Diganta Talukdar',
      license: 'CC BY-SA 4.0',
    };
    const wildlife = section('wildlife', {
      title: t('National parks and biodiversity', 'জাতীয় উদ্যান ও জীববৈচিত্র্য'),
      entityCount: 1,
      live: true,
    });
    const wildlifeEntity = {
      id: 'kaziranga',
      kind: 'national_park',
      name: t('Kaziranga National Park', 'কাজিরাঙ্গা জাতীয় উদ্যান'),
      summary: t('A World Heritage site in Assam', 'অসমের বিশ্ব ঐতিহ্যস্থল'),
      image,
      tags: [],
    };
    const source = stubSource({
      getIndiaSection: vi.fn(async (id) => (id === 'wildlife'
        ? { section: wildlife, entities: [wildlifeEntity] }
        : { section: HUB.sections[0], entities: ENTITIES })),
    });
    renderAt('/learn/gk/india/wildlife', source);

    expect(await screen.findByRole('img', { name: image.alt.bn })).toHaveAttribute('src', image.src);
    const figure = screen.getByRole('img', { name: image.alt.bn }).closest('figure');
    expect(figure).toHaveTextContent('Diganta Talukdar');
    expect(figure).toHaveTextContent('CC BY-SA 4.0');
    expect(screen.getByRole('link', { name: /কাজিরাঙ্গা জাতীয় উদ্যান/ })).toHaveAttribute('href', '/learn/gk/india/wildlife/kaziranga');
  });

  it('the interactive map searches by capital, selects states and UTs, and opens their profile facts', async () => {
    const map = {
      width: 40,
      height: 40,
      land: 'M0,0Z',
      india: 'M1,1 L39,1 L39,39 L1,39 Z',
      neighbours: [],
      states: [
        { id: 'west_bengal', name: t('West Bengal', 'পশ্চিমবঙ্গ'), d: 'M4,4 L18,4 L18,18 L4,18 Z', label: [11, 11] },
        { id: 'delhi', name: t('Delhi', 'দিল্লি'), d: 'M22,22 L30,22 L30,30 L22,30 Z', label: [26, 26] },
      ],
      rivers: [],
      ranges: [],
      peaks: [],
    };
    const entities = [
      { id: 'west_bengal', kind: 'state', name: t('West Bengal', 'পশ্চিমবঙ্গ'), capital: t('Kolkata', 'কলকাতা'), summary: t('Eastern state', 'পূর্ব ভারতের রাজ্য') },
      { id: 'delhi', kind: 'union_territory', name: t('Delhi', 'দিল্লি'), capital: t('New Delhi', 'নয়াদিল্লি'), summary: t('National capital territory', 'জাতীয় রাজধানী অঞ্চল') },
    ];
    const source = stubSource({
      getIndiaMap: vi.fn(async () => map),
      getIndiaSection: vi.fn(async () => ({ section: HUB.sections[0], entities })),
      getIndiaEntity: vi.fn(async (_section, id) => ({
        ...ENTITY,
        entity: {
          ...ENTITY.entity,
          ...entities.find((entity) => entity.id === id),
          groups: [],
          images: [],
          sources: [],
          claims: [],
        },
      })),
    });
    const { user } = renderAt('/learn/gk/india/map', source);
    expect(await screen.findByRole('heading', { level: 1, name: 'ইন্টারঅ্যাক্টিভ ভারতের মানচিত্র' })).toBeInTheDocument();
    const search = await screen.findByRole('searchbox', { name: 'রাজ্য, কেন্দ্রশাসিত অঞ্চল বা রাজধানী খোঁজো' });
    const mapSvg = screen.getByRole('group', { name: 'ইন্টারঅ্যাক্টিভ ভারতের মানচিত্র' });
    const mapGroup = mapSvg.querySelector('g');
    const statePaths = mapSvg.querySelectorAll('path[role="button"]');
    expect(statePaths[0].getAttribute('fill')).not.toBe(statePaths[1].getAttribute('fill'));
    const stateLabels = Array.from(mapSvg.querySelectorAll('text'));
    expect(stateLabels.find((label) => label.textContent === 'পশ্চিমবঙ্গ')).toHaveClass('text-[12px]', 'font-extrabold');
    await user.click(screen.getByRole('button', { name: 'বড় করে দেখো' }));
    expect(mapGroup.getAttribute('transform')).toContain('scale(1.2)');
    await user.click(screen.getByRole('button', { name: /আগের মাপে ফেরো/ }));
    expect(mapGroup.getAttribute('transform')).toContain('scale(1)');
    await user.type(search, 'কলকাতা');
    const [westBengalResult] = screen.getAllByRole('button', { name: /পশ্চিমবঙ্গ/ });
    await user.click(westBengalResult);
    expect(await screen.findByRole('heading', { level: 2, name: 'পশ্চিমবঙ্গ' })).toBeInTheDocument();
    expect(statePaths[0]).toHaveAttribute('fill', '#6366f1');
    expect(stateLabels.find((label) => label.textContent === 'পশ্চিমবঙ্গ')).toHaveClass('fill-white');
    expect(source.getIndiaEntity).toHaveBeenCalledWith('states', 'west_bengal');
    expect(await screen.findByRole('link', { name: /সম্পূর্ণ পরিচিতি/ })).toHaveAttribute('href', '/learn/gk/india/states/west-bengal');

    await user.click(screen.getByRole('button', { name: /পরের রাজ্য বা কেন্দ্রশাসিত অঞ্চল/ }));
    expect(await screen.findByRole('heading', { level: 2, name: 'দিল্লি' })).toBeInTheDocument();
    expect(screen.getByText('কেন্দ্রশাসিত অঞ্চল')).toBeInTheDocument();
    expect(source.getIndiaEntity).toHaveBeenCalledWith('states', 'delhi');
  });

  it('map quiz: tap the named state; a wrong tap shows both; capital mode; tiny UTs are left out; score at the end', async () => {
    const user = userEvent.setup();
    const sq = (x) => `M${x},0 L${x + 9},0 L${x + 9},9 L${x},9 Z`;
    const map = {
      width: 40, height: 10, land: 'M0,0Z',
      states: [
        { id: 'west_bengal', name: t('West Bengal', 'পশ্চিমবঙ্গ'), d: sq(0), label: [4, 4] },
        { id: 'odisha', name: t('Odisha', 'ওড়িশা'), d: sq(10), label: [14, 4] },
        { id: 'lakshadweep', name: t('Lakshadweep', 'লাক্ষাদ্বীপ'), d: sq(20), label: [24, 4] },
      ],
    };
    const entities = [
      { id: 'west_bengal', name: map.states[0].name, capital: t('Kolkata', 'কলকাতা') },
      { id: 'odisha', name: map.states[1].name, capital: t('Bhubaneswar', 'ভুবনেশ্বর') },
      { id: 'lakshadweep', name: map.states[2].name, capital: t('Kavaratti', 'কবরত্তি') },
    ];
    const { container } = render(<MapQuiz map={map} entities={entities} order={['odisha', 'west_bengal']} />);
    const quiz = screen.getByRole('region', { name: /মানচিত্র কুইজ/ });
    const path = (id) => container.querySelector(`path[data-state="${id}"]`);
    expect(path('lakshadweep')).not.toHaveAttribute('role');
    expect(within(quiz).getByRole('status')).toHaveTextContent('ওড়িশা');
    await user.click(path('west_bengal'));
    expect(path('west_bengal')).toHaveAttribute('fill', '#f43f5e');
    expect(path('odisha')).toHaveAttribute('fill', '#10b981');
    expect(within(quiz).getByRole('status')).toHaveTextContent(/তুমি ট্যাপ করেছ.*পশ্চিমবঙ্গ/);
    await user.click(within(quiz).getByRole('button', { name: /পরের প্রশ্ন/ }));
    await user.click(path('west_bengal'));
    await user.click(within(quiz).getByRole('button', { name: /পরের প্রশ্ন/ }));
    expect(within(quiz).getByRole('status')).toHaveTextContent('২টির মধ্যে ১টি ঠিক');
    await user.click(within(quiz).getByRole('button', { name: /রাজধানী দেখে/ }));
    expect(within(quiz).getByRole('status')).toHaveTextContent('ভুবনেশ্বর');
  });

  it('map layers select rivers and physical regions and show feature-specific profile facts', async () => {
    const map = {
      width: 40,
      height: 40,
      land: 'M0,0Z',
      india: 'M1,1 L39,1 L39,39 L1,39 Z',
      neighbours: [],
      states: [],
      rivers: [
        { id: 'ganga', name: t('Ganga', 'গঙ্গা'), d: 'M3,4 L9,10', source: [3, 4], mouth: [9, 10], label: [6, 7] },
        { id: 'yamuna', name: t('Yamuna', 'যমুনা'), d: 'M2,6 L8,12', source: [2, 6], mouth: [8, 12], label: [5, 9] },
      ],
      ranges: [{ id: 'himalayas', kind: 'range', name: t('Himalayas', 'হিমালয়'), d: 'M4,4 L18,4 L18,18 L4,18 Z', label: [11, 11] }],
      peaks: [],
    };
    const makeProfile = (sectionId, id, name, items) => ({
      section: { id: sectionId, emoji: '🗺️', title: t(sectionId, sectionId) },
      entity: {
        id,
        kind: sectionId === 'rivers' ? 'river_system' : 'topic',
        name,
        summary: t('A checked geographical profile.', 'যাচাই করা ভৌগোলিক পরিচিতি।'),
        groups: [{ id: 'facts', title: t('Key facts', 'গুরুত্বপূর্ণ তথ্য'), items: items.map(([itemId, label, value]) => ({ id: itemId, label: t(label, label), value: t(value, value) })) }],
        images: [],
        sources: [],
        claims: [],
      },
    });
    const profiles = {
      'rivers:ganga_system': makeProfile('rivers', 'ganga_system', t('The Ganga system', 'গঙ্গা নদীপ্রণালী'), [
        ['source', 'উৎস', 'গোমুখ, গঙ্গোত্রী হিমবাহ'],
        ['length', 'দৈর্ঘ্য', '২,৫২৫ কিমি'],
        ['mouth', 'মোহনা', 'সাগরদ্বীপের কাছে বঙ্গোপসাগর'],
        ['states', 'নদীপ্রবাহের রাজ্য', 'উত্তরাখণ্ড, উত্তরপ্রদেশ, বিহার, পশ্চিমবঙ্গ'],
      ]),
      'rivers:ganga_tributaries': makeProfile('rivers', 'ganga_tributaries', t('Tributaries of the Ganga', 'গঙ্গার উপনদী'), [
        ['yamuna_source', 'উৎস ও সঙ্গম', 'যমুনোত্রী হিমবাহ থেকে উৎপন্ন হয়ে প্রয়াগরাজে গঙ্গায় মেশে'],
        ['yamuna_states', 'অববাহিকার রাজ্য', 'যমুনা অববাহিকা: উত্তরাখণ্ড, উত্তরপ্রদেশ, হরিয়ানা'],
        ['chambal_route', 'চম্বলের পথ', 'চম্বল রাজস্থানের কোটা হয়ে যমুনায় মেশে'],
      ]),
      'mountains:himalayas': makeProfile('mountains', 'himalayas', t('The Himalayas', 'হিমালয়'), [
        ['origin', 'উৎপত্তি', 'নবীন ভঙ্গিল পর্বত'],
      ]),
    };
    const tributaryItems = profiles['rivers:ganga_tributaries'].entity.groups[0].items;
    profiles['rivers:ganga_tributaries'].entity.groups = [
      { id: 'yamuna', title: t('The Yamuna: longest tributary', 'যমুনা: দীর্ঘতম উপনদী'), items: tributaryItems.slice(0, 2) },
      { id: 'chambal', title: t('The Chambal', 'চম্বল'), items: tributaryItems.slice(2) },
    ];
    const source = stubSource({
      getIndiaMap: vi.fn(async () => map),
      getIndiaSection: vi.fn(async () => ({ section: HUB.sections[0], entities: [] })),
      getIndiaEntity: vi.fn(async (sectionId, id) => profiles[`${sectionId}:${id}`]),
    });
    const { user } = renderAt('/learn/gk/india/map', source);
    await screen.findByRole('heading', { level: 1, name: 'ইন্টারঅ্যাক্টিভ ভারতের মানচিত্র' });

    await user.selectOptions(screen.getByRole('combobox'), 'rivers');
    await user.click(screen.getByRole('button', { name: 'গঙ্গা' }));
    expect(await screen.findByRole('heading', { level: 2, name: 'গঙ্গা' })).toBeInTheDocument();
    expect(await screen.findByText('গোমুখ, গঙ্গোত্রী হিমবাহ')).toBeInTheDocument();
    expect(screen.getByText('২,৫২৫ কিমি')).toBeInTheDocument();
    expect(screen.getByText('সাগরদ্বীপের কাছে বঙ্গোপসাগর')).toBeInTheDocument();
    expect(screen.getByText('উত্তরাখণ্ড, উত্তরপ্রদেশ, বিহার, পশ্চিমবঙ্গ')).toBeInTheDocument();
    expect(source.getIndiaEntity).toHaveBeenCalledWith('rivers', 'ganga_system');
    expect(screen.getByRole('link', { name: /সম্পূর্ণ পরিচিতি/ })).toHaveAttribute('href', '/learn/gk/india/rivers/ganga-system');

    await user.click(screen.getByRole('button', { name: 'যমুনা' }));
    expect(await screen.findByRole('heading', { level: 2, name: 'যমুনা' })).toBeInTheDocument();
    expect(await screen.findByText(/যমুনোত্রী হিমবাহ/)).toBeInTheDocument();
    expect(screen.queryByText(/চম্বল রাজস্থানের কোটা/)).not.toBeInTheDocument();
    expect(source.getIndiaEntity).toHaveBeenCalledWith('rivers', 'ganga_tributaries');

    await user.selectOptions(screen.getByRole('combobox'), 'physical');
    const himalayas = screen.getByRole('button', { name: 'হিমালয়' });
    himalayas.focus();
    expect(himalayas).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(await screen.findByRole('heading', { level: 2, name: 'হিমালয়' })).toBeInTheDocument();
    expect(await screen.findByText('নবীন ভঙ্গিল পর্বত')).toBeInTheDocument();
    expect(source.getIndiaEntity).toHaveBeenCalledWith('mountains', 'himalayas');
  });

  it('the four thematic map layers show sourced mineral belts and filter state facts by topic', async () => {
    const map = {
      width: 600,
      height: 700,
      projection: { lat1: 12, lat2: 32, lat0: 22, lon0: 82.5, n: 0.37, F: 2.6, rho0: 6.3, scale: 100, x0: -0.3, y0: 0.4 },
      frame: { west: 65.5, east: 99.5, south: 5, north: 38.2 },
      land: 'M0,0Z',
      india: 'M10,10 L590,10 L590,690Z',
      neighbours: [],
      seas: [],
      states: [{ id: 'west_bengal', name: t('West Bengal', 'পশ্চিমবঙ্গ'), d: 'M4,4 L18,4 L18,18 Z', label: [11, 11] }],
      rivers: [],
      ranges: [],
      peaks: [],
    };
    const stateProfile = {
      ...ENTITY,
      entity: {
        ...ENTITY.entity,
        groups: [
          {
            id: 'economy',
            title: t('Agriculture, industry and economy', 'কৃষি, শিল্প ও অর্থনীতি'),
            items: [{ id: 'economy', label: t('Economic feature', 'অর্থনৈতিক বৈশিষ্ট্য'), value: t('Tea, jute and rice', 'চা, পাট ও ধান') }],
          },
          {
            id: 'famous_places',
            title: t('National parks and famous places', 'জাতীয় উদ্যান ও বিখ্যাত স্থান'),
            items: [
              { id: 'national_parks', label: t('National parks', 'জাতীয় উদ্যান'), value: t('Sundarbans and Jaldapara', 'সুন্দরবন ও জলদাপাড়া') },
              { id: 'famous_spot', label: t('Famous place', 'বিখ্যাত স্থান'), value: t('Dakshineswar Kali Temple', 'দক্ষিণেশ্বর কালীমন্দির') },
              { id: 'why_famous', label: t('Why famous', 'কেন বিখ্যাত'), value: t('A major pilgrimage site', 'একটি গুরুত্বপূর্ণ তীর্থস্থান') },
              { id: 'unesco_sites', label: t('UNESCO World Heritage properties', 'UNESCO বিশ্ব ঐতিহ্য স্থাপনা'), value: t('Sundarbans and Santiniketan', 'সুন্দরবন ও শান্তিনিকেতন') },
            ],
          },
        ],
        images: [],
        sources: [],
        claims: [],
      },
    };
    const mineralVisual = {
      type: 'india_map',
      alt: t('Mineral belt map', 'খনিজ বলয়ের মানচিত্র'),
      caption: t('States are shaded to show broad belts, not exact locations.', 'বিস্তৃত বলয় বোঝাতে রাজ্য রং করা হয়েছে, নির্দিষ্ট স্থান নয়।'),
      claims: [],
      data: { highlight: [{ label: t('North-eastern plateau belt', 'উত্তর-পূর্ব মালভূমি বলয়'), states: ['west_bengal'], tone: 'rose' }] },
    };
    const mineralProfile = {
      section: { id: 'minerals', emoji: '⛏️', title: t('Minerals', 'খনিজ') },
      entity: {
        id: 'mineral_belts',
        name: t('Mineral belts of India', 'ভারতের খনিজ বলয়'),
        summary: t('Broad geological belts', 'বিস্তৃত ভূতাত্ত্বিক বলয়'),
        groups: [{ id: 'belts', title: t('Main mineral belts', 'প্রধান খনিজ বলয়'), visual: mineralVisual, items: [] }],
        sources: [],
        claims: [],
      },
    };
    const wildlifeImage = {
      src: 'https://upload.wikimedia.org/wikipedia/commons/f/fe/Beauty_of_Kaziranga_National_Park.jpg',
      page: 'https://commons.wikimedia.org/wiki/File:Beauty_of_Kaziranga_National_Park.jpg',
      alt: t('One-horned rhinoceros in Kaziranga', 'কাজিরাঙ্গায় একশৃঙ্গ গন্ডার'),
      caption: t('A rhino at Kaziranga National Park', 'কাজিরাঙ্গা জাতীয় উদ্যানে গন্ডার'),
      credit: 'Diganta Talukdar',
      license: 'CC BY-SA 4.0',
    };
    const wildlifeSection = {
      section: { id: 'wildlife', title: t('National parks and biodiversity', 'জাতীয় উদ্যান ও জীববৈচিত্র্য') },
      entities: [{
        id: 'kaziranga',
        name: t('Kaziranga National Park', 'কাজিরাঙ্গা জাতীয় উদ্যান'),
        image: wildlifeImage,
      }],
    };
    const source = stubSource({
      getIndiaMap: vi.fn(async () => map),
      getIndiaSection: vi.fn(async (id) => (id === 'wildlife'
        ? wildlifeSection
        : { section: HUB.sections[0], entities: [ENTITIES[1]] })),
      getIndiaEntity: vi.fn(async (sectionId) => (sectionId === 'minerals' ? mineralProfile : stateProfile)),
    });
    const { user } = renderAt('/learn/gk/india/map', source);
    await screen.findByRole('heading', { level: 1, name: 'ইন্টারঅ্যাক্টিভ ভারতের মানচিত্র' });

    const layerSelect = screen.getByRole('combobox');
    const statePath = screen.getByRole('group', { name: 'ইন্টারঅ্যাক্টিভ ভারতের মানচিত্র' }).querySelector('path[role="button"]');
    await user.selectOptions(layerSelect, 'minerals');
    expect(await screen.findByRole('heading', { level: 2, name: 'ভারতের খনিজ বলয়' })).toBeInTheDocument();
    expect(statePath).toHaveAttribute('fill', '#fda4af');
    expect(source.getIndiaEntity).toHaveBeenCalledWith('minerals', 'mineral_belts');

    await user.click(statePath);
    await screen.findByRole('heading', { level: 2, name: 'পশ্চিমবঙ্গ' });
    await user.selectOptions(layerSelect, 'parks');
    await user.click(await screen.findByText('জাতীয় উদ্যান ও বিখ্যাত স্থান'));
    expect(await screen.findByText('সুন্দরবন ও জলদাপাড়া')).toBeInTheDocument();
    expect(screen.queryByText('দক্ষিণেশ্বর কালীমন্দির')).not.toBeInTheDocument();
    expect(await screen.findByRole('img', { name: wildlifeImage.alt.bn })).toHaveAttribute('src', wildlifeImage.src);
    expect(screen.getByRole('link', { name: /কাজিরাঙ্গা জাতীয় উদ্যান/ })).toHaveAttribute('href', '/learn/gk/india/wildlife/kaziranga');

    await user.selectOptions(layerSelect, 'economic');
    await user.click(await screen.findByText('কৃষি, শিল্প ও অর্থনীতি'));
    expect(await screen.findByText('চা, পাট ও ধান')).toBeInTheDocument();
    expect(screen.queryByText('সুন্দরবন ও জলদাপাড়া')).not.toBeInTheDocument();

    await user.selectOptions(layerSelect, 'historical');
    await user.click(await screen.findByText('জাতীয় উদ্যান ও বিখ্যাত স্থান'));
    expect(await screen.findByText('দক্ষিণেশ্বর কালীমন্দির')).toBeInTheDocument();
    expect(screen.getByText('সুন্দরবন ও শান্তিনিকেতন')).toBeInTheDocument();
    expect(screen.queryByText('সুন্দরবন ও জলদাপাড়া')).not.toBeInTheDocument();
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

    // Key facts at a glance: basic, then exam-level facts, before the full list.
    const keyFacts = screen.getByRole('region', { name: /এক নজরে মূল তথ্য/ });
    expect(within(keyFacts).getByText('কলকাতা')).toBeInTheDocument();
    expect(within(keyFacts).getByText('গঙ্গা, দামোদর')).toBeInTheDocument();
    expect(within(keyFacts).queryByText('বিশদ ইতিহাস')).not.toBeInTheDocument();

    // Level 2 (default): basic + exam facts; the advanced one is hidden.
    expect(screen.getAllByText('কলকাতা')).toHaveLength(2);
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

    // Asked in WBCS: a wrong tap shows the official answer, the explanation and the paper and key links.
    const asked = screen.getByRole('region', { name: /WBCS-এ যা এসেছে/ });
    expect(within(asked).getByText(/প্রশ্ন ৪১/)).toBeInTheDocument();
    expect(within(asked).queryByRole('link', { name: /সরকারি উত্তরমালা/ })).toBeNull();
    await user.click(within(asked).getByRole('button', { name: /A\..*শিলিগুড়ি/ }));
    expect(within(asked).getByText(/সরকারি উত্তর$/)).toBeInTheDocument();
    expect(within(asked).getByRole('button', { name: /B\..*কলকাতা/ })).toBeDisabled();
    expect(within(asked).getByRole('link', { name: /সরকারি উত্তরমালা/ })).toHaveAttribute('href', 'https://psc.wb.gov.in/k.pdf');
    expect(within(asked).getByRole('status')).toHaveTextContent('১টির মধ্যে ১টি চেষ্টা, ০টি ঠিক');

    // Print / save PDF opens the print dialog.
    const print = vi.spyOn(window, 'print').mockImplementation(() => {});
    await user.click(screen.getByRole('button', { name: /প্রিন্ট \/ PDF/ }));
    await waitFor(() => expect(print).toHaveBeenCalledTimes(1));
    print.mockRestore();
  });

  it('revision list: bookmarked pages, and pages studied a week or more ago (oldest first), published pages only', () => {
    const now = Date.parse('2026-12-24T12:00:00Z');
    const progress = { entities: {
      'states:west_bengal': { studiedAt: '2026-12-10T00:00:00Z', bookmarked: true },
      'rivers:godavari': { studiedAt: '2026-12-01T00:00:00Z', bookmarked: false },
      'rivers:kaveri': { studiedAt: '2026-12-22T00:00:00Z', bookmarked: false },
      'rivers:gone': { studiedAt: '2026-11-01T00:00:00Z', bookmarked: true },
    } };
    const names = { 'states:west_bengal': { bn: 'পশ্চিমবঙ্গ' }, 'rivers:godavari': { bn: 'গোদাবরী' }, 'rivers:kaveri': { bn: 'কাবেরী' } };
    const { bookmarked, due } = revisionList(progress, names, now);
    expect(bookmarked.map((r) => r.id)).toEqual(['west_bengal']);
    expect(due.map((r) => [r.id, r.daysAgo])).toEqual([['godavari', 23], ['west_bengal', 14]]);
  });

  it('progress helpers mirror the server: counts, unmark, last viewed; data-year labels read naturally', () => {
    let p = applyProgress(emptyProgress(), 'states', 'goa', { studied: true, bookmarked: true }, 'T1');
    expect(p.counts).toMatchObject({ studied: 1, bookmarked: 1 });
    p = applyProgress(p, 'states', 'goa', { studied: false, viewed: true }, 'T2');
    expect(p.counts).toMatchObject({ studied: 0, bookmarked: 1 });
    expect(p.last).toEqual({ section: 'states', entity: 'goa', at: 'T2' });
    expect(asOfText('FY2024-25')).toEqual({ en: 'FY 2024-25', bn: 'অর্থবর্ষ ২০২৪-২৫' });
    expect(asOfText('2026-12-22')).toEqual({ en: 'as of 22-12-2026', bn: '২২-১২-২০২৬ অনুযায়ী' });
  });

  it('visual flashcards hide the answer until recall, then reveal and advance', async () => {
    const user = userEvent.setup();
    const cards = [
      { id: 'location', prompt: { bn: 'রঙ করা রাজ্যটি কোনটি?' }, answer: { bn: 'পশ্চিমবঙ্গ' }, explanation: { bn: 'রাজ্যের রাজধানী কলকাতা।' }, claims: ['c01'], image: null },
      { id: 'capital', prompt: { bn: 'পশ্চিমবঙ্গের রাজধানী কী?' }, answer: { bn: 'কলকাতা' }, explanation: { bn: 'কলকাতা পশ্চিমবঙ্গের রাজধানী।' }, claims: ['c01'], image: null },
    ];
    const onRate = vi.fn();
    render(<VisualFlashcards cards={cards} onRate={onRate} />);
    expect(screen.getByText('রঙ করা রাজ্যটি কোনটি?')).toBeInTheDocument();
    expect(screen.queryByText('পশ্চিমবঙ্গ')).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Reveal flashcard answer' }));
    expect(screen.getByText('পশ্চিমবঙ্গ')).toBeInTheDocument();
    expect(screen.getByText('রাজ্যের রাজধানী কলকাতা।')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /ঠিক মনে পড়েছে/ }));
    expect(onRate).toHaveBeenCalledWith('good', 'location');
    await user.click(screen.getByRole('button', { name: /পরের/ }));
    expect(screen.getByText('পশ্চিমবঙ্গের রাজধানী কী?')).toBeInTheDocument();
    expect(screen.queryByText('কলকাতা')).not.toBeInTheDocument();
  });

  it('each flashcard shows only its own question image, with no generic map fallback', async () => {
    const user = userEvent.setup();
    const famousSpotImage = {
      src: 'https://upload.wikimedia.org/wikipedia/commons/1/1c/Tirupati_Temple.jpg',
      page: 'https://commons.wikimedia.org/wiki/File:Tirupati_Temple.jpg',
      alt: { bn: 'তিরুমালা ভেঙ্কটেশ্বর মন্দির' },
      caption: { bn: 'তিরুমালা ভেঙ্কটেশ্বর তীর্থ' },
      credit: 'Mondalpooja',
      license: 'CC BY-SA 4.0',
    };
    const capitalImage = {
      src: 'https://upload.wikimedia.org/wikipedia/commons/4/4d/Andhra_Pradeah_Capital_Region.jpg',
      page: 'https://commons.wikimedia.org/wiki/File:Andhra_Pradeah_Capital_Region.jpg',
      alt: { bn: 'অমরাবতীকে চিহ্নিত করা অন্ধ্রপ্রদেশের রাজধানী অঞ্চলের মানচিত্র' },
      caption: { bn: 'কৃষ্ণা নদীর তীরে অমরাবতীর অবস্থান' },
      credit: 'Vin09',
      license: 'CC BY-SA 4.0',
    };
    render(<VisualFlashcards cards={[
      {
        id: 'andhra_pradesh_famous_spot',
        prompt: { bn: 'অন্ধ্রপ্রদেশের বিখ্যাত মন্দির কোনটি?' },
        answer: { bn: 'তিরুমালা ভেঙ্কটেশ্বর মন্দির' },
        explanation: { bn: 'বিশ্ববিখ্যাত বৈষ্ণব তীর্থ।' },
        image: famousSpotImage,
        claims: ['c01'],
      },
      {
        id: 'andhra_pradesh_capital',
        prompt: { bn: 'অন্ধ্রপ্রদেশের রাজধানী কোনটি?' },
        answer: { bn: 'অমরাবতী' },
        explanation: { bn: 'অমরাবতী অন্ধ্রপ্রদেশের রাজধানী।' },
        image: capitalImage,
        claims: ['c01'],
      },
    ]} />);
    expect(screen.getByRole('img', { name: 'তিরুমালা ভেঙ্কটেশ্বর মন্দির' })).toHaveAttribute('src', famousSpotImage.src);
    await user.click(screen.getByRole('button', { name: /পরের/ }));
    expect(screen.getByRole('img', { name: capitalImage.alt.bn })).toHaveAttribute('src', capitalImage.src);
    expect(screen.queryByRole('img', { name: 'তিরুমালা ভেঙ্কটেশ্বর মন্দির' })).not.toBeInTheDocument();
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

  it('comparison tables and timelines: headings, one cell per column, events in order with a star', () => {
    const b = (bn) => ({ bn });
    const { container, unmount } = render(<HubVisual visual={{
      type: 'compare', claims: ['c01'], alt: b('ছক'),
      data: { cols: [{ label: b('লোকসভা') }, { label: b('রাজ্যসভা') }], rows: [{ label: b('সর্বাধিক সদস্য'), a: b('৫৫০'), b: b('২৫০') }, { label: b('মেয়াদ'), a: b('৫ বছর'), b: b('স্থায়ী কক্ষ') }] },
    }} />);
    expect(screen.getAllByRole('columnheader').map((th) => th.textContent.replace(/EN/g, ''))).toEqual(['', 'লোকসভা', 'রাজ্যসভা']);
    expect(screen.getAllByRole('rowheader').map((th) => th.textContent.replace(/EN/g, ''))).toEqual(['সর্বাধিক সদস্য', 'মেয়াদ']);
    expect(container.querySelectorAll('tbody td')).toHaveLength(4);
    unmount();

    render(<HubVisual visual={{
      type: 'timeline', claims: ['c01'], alt: b('সময়রেখা'),
      data: { rows: [{ when: b('১৮৮৫'), label: b('কংগ্রেস প্রতিষ্ঠা') }, { when: b('১৯০৫'), label: b('বঙ্গভঙ্গ'), mark: true }, { when: b('১৯২০'), label: b('অসহযোগ') }] },
    }} />);
    const events = screen.getAllByRole('listitem');
    expect(events.map((li) => li.textContent.replace(/EN/g, ''))).toEqual(['১৮৮৫কংগ্রেস প্রতিষ্ঠা', '১৯০৫★বঙ্গভঙ্গ', '১৯২০অসহযোগ']);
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
      rivers: [
        { id: 'ganga', name: b('গঙ্গা'), d: 'M210,120 L300,260 L420,400', source: [210, 120], mouth: [420, 400], label: [300, 260] },
      ],
    };
    const data = {
      highlight: [{ label: b('কর্কটক্রান্তি যায়: ৮টি রাজ্য'), states: ['gujarat'], tone: 'amber' }],
      lines: [{ lat: 23.5, label: b('কর্কটক্রান্তি ২৩°৩০´ উ'), short: b('২৩°৩০´ উ') }],
      points: [{ lat: 25.15, lon: 82.57, label: b('মির্জাপুর') }],
      rivers: [
        { id: 'ganga', source_label: b('গঙ্গোত্রী / গোমুখ'), mouth_label: b('সাগরদ্বীপ / বঙ্গোপসাগর'), tone: 'sky' },
      ],
    };
    const { container, unmount } = render(<IndiaMapVisual data={data} map={map} />);
    const svg = container.querySelector('svg');
    expect(svg.textContent).toContain('গুজরাত');
    expect(svg.textContent).not.toContain('লাদাখ'); // only coloured states are named
    expect(svg.textContent).toContain('২৩°৩০´ উ');
    expect(svg.textContent).not.toContain('কর্কটক্রান্তি ২৩°৩০´ উ');
    expect(svg.textContent).toContain('মির্জাপুর');
    expect(svg.textContent).toContain('নেপাল');
    expect(svg.textContent).toContain('গঙ্গা');
    expect(svg.textContent).toContain('গঙ্গোত্রী / গোমুখ');
    expect(svg.textContent).toContain('সাগরদ্বীপ / বঙ্গোপসাগর');
    expect(screen.getByText('শেষপ্রান্ত')).toBeInTheDocument();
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
