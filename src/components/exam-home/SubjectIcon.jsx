/** Code-drawn subject pictures for the exam page: white line art on a coloured tile. */
const DRAWINGS = {
  quant: (
    <>
      <rect x="7" y="5" width="18" height="22" rx="3" />
      <path d="M11 10h10M12 16h.01M16 16h.01M20 16h.01M12 21h.01M16 21h.01M20 20v2" />
    </>
  ),
  reasoning: (
    <>
      <path d="M12 23c0-3-4-4-4-9a8 8 0 0 1 16 0c0 5-4 6-4 9Z" />
      <path d="M12.5 27h7M16 23v-6l-2.5-2.5M16 17l2.5-2.5" />
    </>
  ),
  english: (
    <>
      <path d="M16 9c-2.5-2-6-2.5-10-2v17c4-.5 7.5 0 10 2 2.5-2 6-2.5 10-2V7c-4-.5-7.5 0-10 2Zm0 0v17" />
      <path d="M9.5 12.5h3M9.5 16.5h3M19.5 12.5h3M19.5 16.5h3" />
    </>
  ),
  gs: (
    <>
      <circle cx="16" cy="16" r="10" />
      <path d="M6 16h20M16 6c3.5 3 4.5 6.5 4.5 10S19.5 23 16 26c-3.5-3-4.5-6.5-4.5-10S12.5 9 16 6Z" />
    </>
  ),
  bengali: null,
  computer: (
    <>
      <rect x="5" y="7" width="22" height="14" rx="2" />
      <path d="M12 26h8M16 21v5M10 17v-3M14 17v-6M18 17v-4M22 17v-5" />
    </>
  ),
  agriculture: <path d="M16 27V14M16 18c-6 0-8-4-8-8 5 0 8 3 8 8Zm0-3c0-5 3-8 8-8 0 5-3 8-8 8ZM8 27h16" />,
  it: <path d="m11 11-5 5 5 5M21 11l5 5-5 5M18 8l-4 16" />,
};

export default function SubjectIcon({ code, className = '' }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
      {code === 'bengali'
        ? <text x="16" y="22" textAnchor="middle" fontSize="18" fontWeight="700" fill="currentColor" stroke="none">অ</text>
        : DRAWINGS[code] ?? <path d="M8 6h16v20H8ZM12 12h8M12 17h8" />}
    </svg>
  );
}
