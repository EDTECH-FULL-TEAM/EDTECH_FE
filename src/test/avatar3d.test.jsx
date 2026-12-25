import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import Avatar3D, { initialsOf, toneOf } from '../components/profile/Avatar3D';

describe('3D avatar of the signed-in student', () => {
  it('shows the first and last initials, keeping a Bengali letter with its vowel sign', () => {
    expect(initialsOf('Souvik Kumar Das')).toBe('SD');
    expect(initialsOf('priya')).toBe('P');
    expect(initialsOf('রাহুল কুমার')).toBe('রাকু');
    expect(initialsOf('  ')).toBe('?');
  });

  it('gives each name its own colours, the same every visit', () => {
    expect(toneOf('Priya')).toEqual(toneOf('Priya'));
    expect(toneOf('Priya')).toHaveLength(2);
  });

  it('is announced by the student’s name, with its decoration hidden', () => {
    const { container } = render(<Avatar3D name="Souvik Das" />);
    expect(screen.getByRole('img', { name: 'Souvik Das' })).toHaveTextContent('SD');
    expect(container.querySelectorAll('[aria-hidden="true"]').length).toBeGreaterThan(2);
  });
});
