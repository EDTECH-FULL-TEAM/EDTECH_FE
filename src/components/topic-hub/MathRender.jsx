import { memo, useMemo } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkMath from 'remark-math';
import remarkGfm from 'remark-gfm';
import rehypeKatex from 'rehype-katex';
import katex from 'katex';
import 'katex/dist/katex.min.css';
import { HIGHLIGHT_CLASS, highlightParts } from './Localized';
import ExamChart from './ExamChart';
import ReasonFigure from './ReasonFigure';

/*
 * The Markdown + KaTeX renderer behind <Localized markdown>, <MathMarkdown> and <Tex>. It is large (KaTeX alone is
 * over 250 kB), so it is its own chunk, loaded right after the first paint (see loadMathRender in Localized.jsx)
 * instead of holding up every page.
 */

// GFM for tables (study books use them for lists of facts). singleTilde off: content writes "~২,৫০০ কিমি"
// for "about", and two such "~" on one line must not turn into strikethrough.
const REMARK_PLUGINS = [[remarkGfm, { singleTilde: false }], remarkMath];

/**
 * Opt-in (`breaks`): a single newline inside a paragraph becomes a line break, as authors of
 * lessons expect ("Statement: …" on one line, "Conclusions: …" on the next). Off by default
 * because book chapters wrap long paragraphs across lines. Code blocks and math are separate
 * node types and stay untouched.
 */
function remarkSoftBreaks() {
  const walk = (node) => {
    if (!node.children) return;
    node.children = node.children.flatMap((child) => {
      if (child.type !== 'text' || !child.value.includes('\n')) {
        walk(child);
        return [child];
      }
      return child.value.split('\n').flatMap((part, i) => [...(i ? [{ type: 'break' }] : []), ...(part ? [{ type: 'text', value: part }] : [])]);
    });
  };
  return walk;
}
const REMARK_PLUGINS_BREAKS = [...REMARK_PLUGINS, remarkSoftBreaks];
// ✗ / ✓ in content (wrong vs right examples) become red / green badges so students see them at once.
const MARK_RE = /([✗✘✓✔])/;
const MARK_CLASS = { '✗': 'mark-wrong', '✘': 'mark-wrong', '✓': 'mark-right', '✔': 'mark-right' };
function rehypeRightWrongMarks() {
  const walk = (node) => {
    if (!node.children || (node.type === 'element' && (node.tagName === 'code' || node.tagName === 'pre'))) return;
    node.children = node.children.flatMap((child) => {
      if (child.type !== 'text' || !MARK_RE.test(child.value)) {
        walk(child);
        return [child];
      }
      return child.value.split(MARK_RE).filter(Boolean).map((part) =>
        MARK_CLASS[part]
          ? { type: 'element', tagName: 'span', properties: { className: [MARK_CLASS[part]] }, children: [{ type: 'text', value: part }] }
          : { type: 'text', value: part },
      );
    });
  };
  return walk;
}

// strict:'ignore' so editor typos degrade to red source text instead of breaking the page.
const REHYPE_PLUGINS = [rehypeRightWrongMarks, [rehypeKatex, { throwOnError: false, strict: 'ignore' }]];
// Links in content are sources (e.g. a current-affairs question's PIB release):
// open them in a new tab so the student keeps their place in practice.
const Anchor = ({ href, children }) => (
  <a href={href} target="_blank" rel="noopener noreferrer" className="font-medium text-indigo-600 underline underline-offset-2 hover:text-indigo-500 dark:text-indigo-400">
    {children}
  </a>
);
// Wide tables scroll sideways inside their own box instead of widening the page on phones.
const Table = ({ children }) => (
  <div className="md-table">
    <table>{children}</table>
  </div>
);
// A ```chart block is drawn as a chart and a ```figure block as a picture; any other code block stays as it is.
const Pre = ({ children, node, ...rest }) => {
  const code = node?.children?.[0];
  if (code?.properties?.className?.includes('language-chart')) return <ExamChart source={code.children?.[0]?.value ?? ''} />;
  if (code?.properties?.className?.includes('language-figure')) return <ReasonFigure source={code.children?.[0]?.value ?? ''} />;
  return <pre {...rest}>{children}</pre>;
};
const BLOCK_COMPONENTS = { a: Anchor, table: Table, pre: Pre };
const INLINE_COMPONENTS = { p: ({ children }) => children, a: Anchor, pre: Pre };

function rehypeHighlight({ terms }) {
  const walk = (node) => {
    if (!node.children) return;
    const cls = node.properties?.className;
    if (node.type === 'element' && (['code', 'pre', 'mark'].includes(node.tagName) || (Array.isArray(cls) && cls.some((c) => String(c).startsWith('katex') || String(c).startsWith('hl-'))))) return;
    node.children = node.children.flatMap((child) => {
      if (child.type !== 'text') {
        walk(child);
        return [child];
      }
      return highlightParts(child.value, terms).map(([value, kind]) =>
        kind ? { type: 'element', tagName: 'span', properties: { className: HIGHLIGHT_CLASS[kind].split(' ') }, children: [{ type: 'text', value }] } : { type: 'text', value },
      );
    });
  };
  return walk;
}

export const MathMarkdown = memo(function MathMarkdown({ source, inline = false, highlight = null, breaks = false }) {
  // Highlighting runs after KaTeX so formulas are never split.
  const rehype = useMemo(() => (highlight ? [...REHYPE_PLUGINS, [rehypeHighlight, { terms: highlight }]] : REHYPE_PLUGINS), [highlight]);
  const remark = breaks ? REMARK_PLUGINS_BREAKS : REMARK_PLUGINS;
  if (inline) {
    return (
      <span className="md-inline">
        <ReactMarkdown remarkPlugins={remark} rehypePlugins={rehype} components={INLINE_COMPONENTS}>
          {source}
        </ReactMarkdown>
      </span>
    );
  }
  return (
    <div className="md-body">
      <ReactMarkdown remarkPlugins={remark} rehypePlugins={rehype} components={BLOCK_COMPONENTS}>
        {source}
      </ReactMarkdown>
    </div>
  );
});

/** A language-neutral LaTeX formula. KaTeX output includes MathML for screen readers. */
export const Tex = memo(function Tex({ latex, display = false, className = '' }) {
  const html = useMemo(
    () => katex.renderToString(latex, { displayMode: display, throwOnError: false, strict: 'ignore', output: 'htmlAndMathml' }),
    [latex, display],
  );
  return <span className={className} dangerouslySetInnerHTML={{ __html: html }} />;
});

