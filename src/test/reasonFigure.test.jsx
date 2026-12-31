import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import ReasonFigure from '../components/topic-hub/ReasonFigure';
import { MathMarkdown } from '../components/topic-hub/MathRender';
import { plainMarkdown } from '../components/topic-hub/Localized';

const circle = (r) => ({ shapes: [{ k: 'c', x: 50, y: 50, r }] });
const series = { panels: [circle(10), circle(20), { ask: true }], options: [circle(25), circle(30), circle(35), circle(40)] };
const block = (d) => `Which figure comes next?\n\n\`\`\`figure\n${JSON.stringify(d)}\n\`\`\``;

describe('pictures of Reasoning questions', () => {
  it('draws the panels, the "?" square and the four answers named A to D', () => {
    const { container } = render(<ReasonFigure source={JSON.stringify(series)} />);
    expect(screen.getByRole('img')).toHaveAccessibleName('3 pictures; answer pictures A, B, C, D');
    expect(container.querySelectorAll('svg')).toHaveLength(7);
    expect([...container.querySelectorAll('circle')].map((c) => c.getAttribute('r'))).toEqual(['10', '20', '25', '30', '35', '40']);
    expect(container.textContent).toBe('?ABCD');
  });

  it('every kind of shape, and letters turned as in a mirror and in water', () => {
    const shapes = [
      { k: 'e', x: 50, y: 50, rx: 30, ry: 10, a: 45 }, { k: 'r', x: 1, y: 1, w: 9, h: 9, f: 1 }, { k: 'p', pts: [[0, 0], [9, 0], [0, 9]], f: 2 },
      { k: 'l', pts: [[0, 0], [9, 9]] }, { k: 't', x: 30, y: 40, s: 'R', flip: 'x' }, { k: 't', x: 30, y: 40, s: 'P', flip: 'y' },
    ];
    const { container } = render(<ReasonFigure source={JSON.stringify({ panels: [{ shapes, label: '1' }] })} />);
    for (const tag of ['ellipse', 'rect', 'polygon', 'polyline']) expect(container.querySelectorAll(tag)).toHaveLength(1);
    expect([...container.querySelectorAll('text')].map((x) => x.getAttribute('transform'))).toEqual(['translate(60 0) scale(-1 1)', 'translate(0 80) scale(1 -1)']);
  });

  it('a broken picture draws nothing instead of a wrong one', () => {
    const { container, rerender } = render(<ReasonFigure source="{" />);
    for (const source of ['{}', '{"panels":[{}]}', '{"panels":[{"shapes":[{"k":"z"}]}]}']) {
      rerender(<ReasonFigure source={source} />);
      expect(container).toBeEmptyDOMElement();
    }
  });

  it('a question text shows its picture; a one-line preview shows a mark, not the numbers', () => {
    render(<MathMarkdown source={block(series)} />);
    expect(screen.getByRole('img')).toBeInTheDocument();
    expect(plainMarkdown(block(series))).toBe('Which figure comes next?\n\n🖼️');
  });
});
