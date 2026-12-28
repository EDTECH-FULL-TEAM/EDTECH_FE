import { describe, expect, it } from 'vitest';
import { render } from '@testing-library/react';
import { MathMarkdown } from '../components/topic-hub/Localized';

describe('MathMarkdown breaks', () => {
  it('keeps a single newline as a space by default (book paragraphs wrap across lines)', () => {
    const { container } = render(<MathMarkdown source={'line one\nline two'} />);
    expect(container.querySelector('br')).toBeNull();
    expect(container.textContent).toContain('line one');
  });

  it('turns a single newline into a line break when breaks is on (lessons)', () => {
    const { container } = render(<MathMarkdown breaks source={'Statement: All pens are books.\nConclusions: I. Some books are pens.'} />);
    expect(container.querySelectorAll('br')).toHaveLength(1);
    expect(container.querySelectorAll('p')).toHaveLength(1);
  });

  it('leaves code blocks and math untouched', () => {
    const source = 'Tree:\n\n```\nA = B\n|\nC\n```\n\n$x^2$ and\nnext';
    const { container } = render(<MathMarkdown breaks source={source} />);
    expect(container.querySelector('pre code').textContent).toBe('A = B\n|\nC\n');
    expect(container.querySelector('pre br')).toBeNull();
    expect(container.querySelector('.katex')).not.toBeNull();
    expect(container.querySelectorAll('br')).toHaveLength(1);
  });

  it('shows text the server escaped (Excel references, #####, a web address) exactly as typed', () => {
    const typed = 'In =$B$5*2 the cell shows ##### at https://www.example.com';
    const sent = 'In =\\$B\\$5\\*2 the cell shows \\#\\#\\#\\#\\# at https:\u2060//www\u2060.example.com';
    const { container } = render(<MathMarkdown source={sent} />);
    expect(container.textContent.replaceAll('\u2060', '').trim()).toBe(typed);
    expect(container.querySelector('.katex, em, a, h1')).toBeNull();
  });
});
