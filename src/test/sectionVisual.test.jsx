import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import SectionVisual, { keyTerms, visualKind } from '../components/learn/SectionVisual';

const section = {
  id: 'budget',
  heading: 'বাজেট কী',
  quick: 'বাজেট একটি বার্ষিক বিবৃতি। এটি সংসদে পেশ হয়।',
  standard: 'সংবিধানে নাম **বার্ষিক আর্থিক বিবৃতি**। আর্থিক বছর **১ এপ্রিল থেকে ৩১ মার্চ**। এর সঙ্গে আসে **অর্থ বিল (Finance Bill)**। আবার **বার্ষিক আর্থিক বিবৃতি** শব্দটি দেখো।',
};

describe('SectionVisual', () => {
  it('key terms are the bold phrases, once each, with the sentence they come from', () => {
    const t = keyTerms(section.standard);
    expect(t.map((x) => x.term)).toEqual(['বার্ষিক আর্থিক বিবৃতি', '১ এপ্রিল থেকে ৩১ মার্চ', 'অর্থ বিল (Finance Bill)']);
    expect(t[1].sentence).toBe('আর্থিক বছর ১ এপ্রিল থেকে ৩১ মার্চ।');
  });

  it('chooses timeline for dated events, a concept map for 3+ terms, otherwise a summary', () => {
    expect(visualKind(section, [{ when: '১৯০৫' }, { when: '১৯১১' }])).toBe('timeline');
    expect(visualKind(section, [])).toBe('map');
    expect(visualKind({ ...section, standard: 'সাধারণ লেখা।' }, [])).toBe('summary');
  });

  it('a concept-map branch shows its sentence; a timeline year shows what happened', async () => {
    const user = userEvent.setup();
    const { unmount } = render(<SectionVisual book="economy" section={section} />);
    expect(screen.getByText('Drawn from this section’s text')).toBeInTheDocument();
    await user.click(screen.getAllByRole('button', { name: 'অর্থ বিল (Finance Bill)' })[0]);
    expect(screen.getByText('এর সঙ্গে আসে অর্থ বিল (Finance Bill)।')).toBeInTheDocument();
    unmount();
    render(<SectionVisual book="history" section={section} events={[{ when: '১৯০৫', title: 'বঙ্গভঙ্গ', what: 'কার্জন বাংলা ভাগ করেন।' }, { when: '১৯১১', title: 'রদ', what: 'বঙ্গভঙ্গ রদ হয়।' }]} />);
    await user.click(screen.getByRole('button', { name: /বঙ্গভঙ্গ/ }));
    expect(screen.getByText('কার্জন বাংলা ভাগ করেন।')).toBeInTheDocument();
  });
});
