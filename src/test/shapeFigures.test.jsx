import { createRequire } from 'node:module';
import katex from 'katex';
import { render } from '@testing-library/react';
import { beforeAll, describe, expect, it } from 'vitest';
import ShapeFigures, { formulaView, loadDrawings } from '../components/topic-hub/ShapeFigures';
import { SHAPES, SHAPE_FILES } from '../components/topic-hub/ShapeDrawings';
import { CHAPTERS } from '../components/topic-hub/shapes/chapters';
import { inLang } from '../components/topic-hub/shapes/kit';
import { FormulaCard } from '../components/topic-hub/ConceptCards';
import { loadMathRender } from '../components/topic-hub/Localized';

const need = createRequire(import.meta.url);
const sheets = need('../../../backend/db/seed/topic-summaries').buildTopicSummaries();
const quant = Object.fromEntries(sheets.filter((s) => s.slug.startsWith('quant.')).map((s) => [s.slug.slice(6), s]));
const allPatterns = need('../../../backend/db/patterns').loadPatterns().map((p) => p.doc).filter((d) => d.subject === 'quant');

/** Works out one side of an example written in LaTeX with numbers only. */
function value(tex) {
  const group = (s, i) => { let deep = 0; for (let j = i; j < s.length; j++) { if (s[j] === '{') deep++; if (s[j] === '}' && --deep === 0) return [s.slice(i + 1, j), j + 1]; } throw new Error(`braces: ${s}`); };
  let s = tex.replace(/\\left|\\right|\\,|\\ |\\%/g, '').replace(/\\times/g, '*').replace(/\\div/g, '/').replace(/\\frac/g, '\\dfrac').replaceAll('[', '(').replaceAll(']', ')');
  for (let i; (i = s.indexOf('\\dfrac')) >= 0;) { const [a, j] = group(s, i + 6); const [b, k] = group(s, j); s = `${s.slice(0, i)}((${a})/(${b}))${s.slice(k)}`; }
  for (let i; (i = s.indexOf('\\sqrt')) >= 0;) { const [a, j] = group(s, i + 5); s = `${s.slice(0, i)}Math.sqrt(${a})${s.slice(j)}`; }
  s = s.replace(/\^\{([^{}]*)\}/g, '**($1)').replace(/\^(\d)/g, '**$1');
  if (/[^\d\s.+\-*/()]/.test(s.replaceAll('Math.sqrt', ''))) throw new Error(`not only numbers: ${tex} -> ${s}`);
  return new Function(`return ${s}`)();
}

describe('formula pictures', () => {
  beforeAll(loadDrawings);

  it('every formula of every maths chapter has a picture, or is meant to be shown as an equation; no key is left over', () => {
    expect(Object.keys(CHAPTERS).sort()).toEqual(Object.keys(quant).sort());
    for (const [topic, c] of Object.entries(CHAPTERS)) {
      const named = [...Object.keys(c.formulas), ...(c.onePerLine ?? []), ...Object.keys(c.lines ?? {})];
      expect(named.sort(), topic).toEqual(quant[topic].formulas.map((f) => f.key).sort());
      for (const key of c.onePerLine ?? []) expect(formulaView(`quant.${topic}`, quant[topic].formulas.find((f) => f.key === key)).lines.length, key).toBeGreaterThan(1);
      const patterns = allPatterns.find((d) => d.topic === topic).patterns.map((p) => p.key);
      expect(Object.keys(c.patterns).filter((k) => !patterns.includes(k)), topic).toEqual([]);
      const lesson = need(`../../../backend/db/lessons/quant/${topic}.js`);
      const headings = lesson.levels.flatMap((l) => l.sections.map((s) => s.heading.en));
      expect(Object.keys(c.lessons).filter((h) => !headings.includes(h)), topic).toEqual([]);
    }
  });

  it('no picture is named twice, missing or unused', () => {
    expect(SHAPE_FILES.reduce((n, f) => n + Object.keys(f).length, 0)).toBe(Object.keys(SHAPES).length);
    const used = new Set(Object.values(CHAPTERS).flatMap((c) => [c.formulas, c.patterns, c.lessons]).flatMap((m) => Object.values(m).flat()));
    expect([...used].filter((id) => !SHAPES[id])).toEqual([]);
    expect(Object.keys(SHAPES).filter((id) => !used.has(id))).toEqual([]);
  });

  it('every picture draws, has both languages and formulas KaTeX can set', () => {
    for (const [id, s] of Object.entries(SHAPES)) {
      const { container, unmount } = render(<ShapeFigures ids={[id]} />);
      expect(container.querySelector('svg').childElementCount, id).toBeGreaterThan(0);
      expect(container.querySelector('svg').innerHTML, id).not.toMatch(/NaN|undefined|Infinity/);
      unmount();
      for (const text of [s.name, ...(s.note ? [s.note] : []), ...s.rows.map((x) => x.label).filter(Boolean)]) expect(text.en && (text.en === text.bn || /[\u0980-\u09FF]|^[A-Z]{2}$/.test(text.bn)), `${id}: ${text.en}`).toBeTruthy();
      expect(`${s.name.bn} ${s.note?.bn}`, id).not.toMatch(/করুন|আপনি/);
      for (const x of s.rows.filter((q) => q.tex)) for (const l of ['en', 'bn']) expect(() => katex.renderToString(inLang(x.tex, l), { throwOnError: true, strict: 'ignore' }), `${id}: ${x.tex}`).not.toThrow();
    }
  });

  it('every example works out: all its sides are equal', () => {
    let n = 0;
    for (const [id, s] of Object.entries(SHAPES)) for (const x of s.rows.filter((q) => q.eg)) {
      const sides = x.tex.split('=').map(value);
      expect(sides.length, `${id}: ${x.tex}`).toBeGreaterThan(1);
      for (const v of sides) expect(v, `${id}: ${x.tex}`).toBeCloseTo(sides[0], 6);
      n++;
    }
    expect(n).toBeGreaterThan(100);
  });

  it('a card shows its pictures instead of the long equation; a list has one fact per line', async () => {
    await loadMathRender();
    const card = (key, topic, slug = `quant.${topic}`) => render(<FormulaCard formula={{ ...quant[topic].formulas.find((f) => f.key === key), variables: [] }} slug={slug} />).container;
    const quad = card('quadrilaterals', 'mensuration');
    expect(quad.querySelectorAll('[data-shape]')).toHaveLength(5);
    expect(quad.querySelector('.formula-display')).toBeNull();
    expect(card('unit_conversions', 'mensuration').querySelectorAll('.formula-display')).toHaveLength(4);
    expect(card('abc_identity', 'algebra').querySelectorAll('.formula-display')).toHaveLength(3);
    const elsewhere = card('circle', 'mensuration', 'quant.other');
    expect(elsewhere.querySelector('[data-shape]')).toBeNull();
    expect(elsewhere.querySelectorAll('.formula-display')).toHaveLength(1);
  });
});
