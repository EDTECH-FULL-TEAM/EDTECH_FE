import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import HotspotModel from '../components/learn/HotspotModel';
import { factPoints } from '../lib/factPoints';

const model = {
  title: 'মানবদেহের মডেল',
  intro: 'বিন্দুতে ছোঁও',
  src: 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/62/x.svg/960px-x.svg.png',
  page: 'https://commons.wikimedia.org/wiki/File:x.svg',
  alt: 'মানবদেহ',
  credit: 'Someone',
  license: 'CC BY-SA 3.0',
  view: { top: 0, bottom: 50 },
  hotspots: [
    { id: 'heart', x: 50, y: 30, name: 'হৃৎপিণ্ড', en: 'Heart', body: 'চারটি প্রকোষ্ঠ।', section: 'circulation' },
    { id: 'lungs', x: 40, y: 25, name: 'ফুসফুস', en: 'Lungs', body: 'অ্যালভিওলাই।', section: 'respiration' },
    { id: 'kidney', x: 60, y: 40, name: 'বৃক্ক', en: 'Kidney', body: 'নেফ্রন।', section: 'excretion' },
  ],
};

const show = (props = {}) => {
  const utils = render(<HotspotModel model={model} {...props} />);
  fireEvent.load(screen.getByRole('img', { name: 'মানবদেহ' }));
  return { user: userEvent.setup(), ...utils };
};

describe('HotspotModel', () => {
  it('explore: a tapped point shows its name, text and a link to its section', async () => {
    const onSection = vi.fn();
    const { user } = show({ onSection });
    expect(screen.getByText('বিন্দুতে ছোঁও')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'হৃৎপিণ্ড' }));
    expect(screen.getByText('চারটি প্রকোষ্ঠ।')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Read this part of the chapter/ }));
    expect(onSection).toHaveBeenCalledWith('circulation');
    await user.click(screen.getByRole('button', { name: /Next/ }));
    expect(screen.getByText('অ্যালভিওলাই।')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Wikimedia Commons' })).toHaveAttribute('href', model.page);
  });

  it('quiz: asks for each part in turn, marks right and wrong, and gives a score', async () => {
    const { user } = show({ shuffleFn: (ids) => ids });
    await user.click(screen.getByRole('radio', { name: /Test yourself/ }));
    expect(screen.getByText(/Find: হৃৎপিণ্ড/)).toBeInTheDocument();
    const dots = screen.getAllByRole('button').filter((b) => /^[১২৩]$/.test(b.textContent));
    await user.click(dots[0]); // heart: right
    expect(screen.getByText('Right!')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Next/ }));
    expect(screen.getByText(/Find: ফুসফুস/)).toBeInTheDocument();
    await user.click(dots[2]); // kidney: wrong
    expect(screen.getByText(/that is বৃক্ক/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Next/ }));
    await user.click(dots[2]); // kidney: right
    await user.click(screen.getByRole('button', { name: /Next/ }));
    expect(screen.getByText('You found 2 of 3')).toBeInTheDocument();
  });
});

describe('factPoints', () => {
  it('turns a run of dated clauses into a timeline and keeps every word', () => {
    const t = 'In 1875 A reported; in 1921 B began; in 1922 C began and in 1955 D began.';
    const p = factPoints(t);
    expect(p.map((x) => x.year)).toEqual(['1875', '1921', '1922']);
    expect(p.map((x) => x.text).join('; ')).toBe(t.replace(/\.$/, ''));
    expect(factPoints('১৮৭৫ সালে ক; ১৯২১ সালে খ; ১৯২২ সালে গ।').map((x) => x.year)).toEqual(['১৮৭৫', '১৯২১', '১৯২২']);
  });

  it('gives plain points when not every clause is dated, and nothing for a sentence', () => {
    expect(factPoints('Alpha is first here; Beta is second; Gamma 1990 third').every((x) => x.year === null)).toBe(true);
    expect(factPoints('One plain sentence with no clauses.')).toBeNull();
    expect(factPoints('Two parts only; here')).toBeNull();
  });
});
