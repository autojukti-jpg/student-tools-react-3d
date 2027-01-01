import React, { useEffect, useMemo, useState } from 'react';
import { BookMarked, BookOpen, Check, Copy, Download, ExternalLink, Library, Search, Trash2, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SEO } from '../components/SEO';
import { PageTransition } from '../components/MotionPrimitives';

/* Free international book library: public-domain classics from
   Project Gutenberg + free peer-reviewed OpenStax textbooks.
   Every link is the official source. Nothing is sold here. */

interface Book {
  id: string; title: string; author: string; year: string;
  category: string; source: 'Project Gutenberg' | 'OpenStax';
  url: string; about: string; emoji: string;
}
const G = (id: number) => `https://www.gutenberg.org/ebooks/${id}`;
const BOOKS: Book[] = [
  { id: 'pride', title: 'Pride and Prejudice', author: 'Jane Austen', year: '1813', category: 'Classic Fiction', source: 'Project Gutenberg', url: G(1342), emoji: '💌', about: 'Elizabeth Bennet and Mr Darcy in the most loved English romance — perfect for IELTS-level reading practice.' },
  { id: 'alice', title: "Alice's Adventures in Wonderland", author: 'Lewis Carroll', year: '1865', category: 'Classic Fiction', source: 'Project Gutenberg', url: G(11), emoji: '🐰', about: 'A short, fun classic full of wordplay. Great first English book.' },
  { id: 'sherlock', title: 'The Adventures of Sherlock Holmes', author: 'Arthur Conan Doyle', year: '1892', category: 'Classic Fiction', source: 'Project Gutenberg', url: G(1661), emoji: '🔍', about: '12 detective stories. Easy to read one story at a time.' },
  { id: 'frankenstein', title: 'Frankenstein', author: 'Mary Shelley', year: '1818', category: 'Classic Fiction', source: 'Project Gutenberg', url: G(84), emoji: '🧟', about: 'The original science-fiction novel about a scientist and his creation.' },
  { id: 'expectations', title: 'Great Expectations', author: 'Charles Dickens', year: '1861', category: 'Classic Fiction', source: 'Project Gutenberg', url: G(1400), emoji: '🎩', about: 'Pip\'s journey from poor orphan to gentleman in Victorian London.' },
  { id: 'tale', title: 'A Tale of Two Cities', author: 'Charles Dickens', year: '1859', category: 'Classic Fiction', source: 'Project Gutenberg', url: G(98), emoji: '⚖️', about: 'London and Paris during the French Revolution — famous opening line in English literature.' },
  { id: 'jane', title: 'Jane Eyre', author: 'Charlotte Brontë', year: '1847', category: 'Classic Fiction', source: 'Project Gutenberg', url: G(1260), emoji: '🌹', about: 'An orphan girl becomes a governess and finds love and independence.' },
  { id: 'dracula', title: 'Dracula', author: 'Bram Stoker', year: '1897', category: 'Classic Fiction', source: 'Project Gutenberg', url: G(345), emoji: '🧛', about: 'The vampire novel that started it all, told through letters and diaries.' },
  { id: 'dorian', title: 'The Picture of Dorian Gray', author: 'Oscar Wilde', year: '1890', category: 'Classic Fiction', source: 'Project Gutenberg', url: G(174), emoji: '🖼️', about: 'A young man stays beautiful while his portrait grows old and ugly.' },
  { id: 'moby', title: 'Moby Dick', author: 'Herman Melville', year: '1851', category: 'Classic Fiction', source: 'Project Gutenberg', url: G(2701), emoji: '🐋', about: 'Captain Ahab hunts the white whale — a great American classic.' },
  { id: 'metamorphosis', title: 'The Metamorphosis', author: 'Franz Kafka', year: '1915', category: 'Classic Fiction', source: 'Project Gutenberg', url: G(5200), emoji: '🪲', about: 'A man wakes up as a giant insect. Short and unforgettable.' },
  { id: 'grimm', title: "Grimms' Fairy Tales", author: 'Jacob & Wilhelm Grimm', year: '1812', category: 'Classic Fiction', source: 'Project Gutenberg', url: G(2591), emoji: '🏰', about: 'Cinderella, Snow White and more original fairy tales — easy English.' },
  { id: 'artofwar', title: 'The Art of War', author: 'Sun Tzu', year: 'c. 500 BC', category: 'Philosophy & Strategy', source: 'Project Gutenberg', url: G(132), emoji: '♟️', about: 'Ancient strategy classic, read today by business and leadership students.' },
  { id: 'meditations', title: 'Meditations', author: 'Marcus Aurelius', year: 'c. 180 AD', category: 'Philosophy & Strategy', source: 'Project Gutenberg', url: G(2680), emoji: '🏛️', about: 'A Roman emperor\'s private notes on staying calm and strong.' },
  { id: 'prince', title: 'The Prince', author: 'Niccolò Machiavelli', year: '1532', category: 'Philosophy & Strategy', source: 'Project Gutenberg', url: G(1232), emoji: '👑', about: 'The famous book on power and politics.' },
  { id: 'beowulf', title: 'Beowulf', author: 'Unknown (Old English epic)', year: 'c. 1000 AD', category: 'Philosophy & Strategy', source: 'Project Gutenberg', url: G(16328), emoji: '🐉', about: 'The oldest English epic poem — hero versus monsters.' },
  { id: 'algebra', title: 'College Algebra 2e', author: 'OpenStax (Rice University)', year: '2021', category: 'University Textbooks', source: 'OpenStax', url: 'https://openstax.org/details/books/college-algebra-2e', emoji: '➗', about: 'Free peer-reviewed university algebra textbook with exercises.' },
  { id: 'calculus', title: 'Calculus Volume 1', author: 'OpenStax (Rice University)', year: '2025', category: 'University Textbooks', source: 'OpenStax', url: 'https://openstax.org/details/books/calculus-volume-1', emoji: '∫', about: 'Limits, derivatives and integrals — free university textbook.' },
  { id: 'biology', title: 'Biology 2e', author: 'OpenStax (Rice University)', year: '2018', category: 'University Textbooks', source: 'OpenStax', url: 'https://openstax.org/details/books/biology-2e', emoji: '🧬', about: 'Complete free university biology textbook.' },
  { id: 'chemistry', title: 'Chemistry 2e', author: 'OpenStax (Rice University)', year: '2019', category: 'University Textbooks', source: 'OpenStax', url: 'https://openstax.org/details/books/chemistry-2e', emoji: '🧪', about: 'Free general chemistry textbook used by universities worldwide.' },
  { id: 'psychology', title: 'Psychology 2e', author: 'OpenStax (Rice University)', year: '2020', category: 'University Textbooks', source: 'OpenStax', url: 'https://openstax.org/details/books/psychology-2e', emoji: '🧠', about: 'Free introduction to psychology textbook.' },
];
const CATS = ['ALL', 'Classic Fiction', 'Philosophy & Strategy', 'University Textbooks'];
const cardCls = 'rounded-2xl border border-horizon-border bg-horizon-surface p-5 shadow-card';
const inputCls = 'w-full rounded-xl border border-horizon-border bg-horizon-bg px-3 py-2.5 text-sm text-horizon-text';
const LS_KEY = 'st_my_library_v1';

export const BooksAndResearchPage: React.FC = () => {
  const { trackToolUsage } = useApp();
  const [search, setSearch] = useState('');
  const [cat, setCat] = useState('ALL');
  const [tab, setTab] = useState<'library' | 'mine' | 'citation'>('library');
  const [mine, setMine] = useState<Record<string, number>>(() => {
    try { return JSON.parse(localStorage.getItem(LS_KEY) || '{}'); } catch { return {}; }
  });
  const [notice, setNotice] = useState('');
  const [style, setStyle] = useState<'APA' | 'MLA' | 'Harvard'>('APA');
  const [cAuthor, setCAuthor] = useState('Austen, J.');
  const [cYear, setCYear] = useState('1813');
  const [cTitle, setCTitle] = useState('Pride and Prejudice');
  const [cSource, setCSource] = useState('Project Gutenberg');
  const [refs, setRefs] = useState<string[]>([]);
  const [reading, setReading] = useState<Book | null>(null);
  const [readText, setReadText] = useState('');
  const [readError, setReadError] = useState('');
  const [fontSize, setFontSize] = useState(17);
  const openReader = async (b: Book) => {
    setReading(b); setReadText(''); setReadError('');
    trackToolUsage('Book Read Here');
    try {
      const res = await fetch(`${import.meta.env.BASE_URL}books/${b.id}.txt`);
      if (!res.ok) throw new Error('bad');
      setReadText(await res.text());
    } catch { setReadError('Could not load this book. Please try again.'); }
  };

  useEffect(() => { localStorage.setItem(LS_KEY, JSON.stringify(mine)); }, [mine]);
  const visible = useMemo(() => BOOKS.filter((b) =>
    (cat === 'ALL' || b.category === cat)
    && (!search.trim() || `${b.title} ${b.author}`.toLowerCase().includes(search.trim().toLowerCase()))), [cat, search]);
  const myBooks = BOOKS.filter((b) => b.id in mine);
  const finished = myBooks.filter((b) => mine[b.id] >= 100).length;
  const citation = style === 'APA'
    ? `${cAuthor} (${cYear}). ${cTitle}. ${cSource}.`
    : style === 'MLA' ? `${cAuthor} "${cTitle}." ${cSource}, ${cYear}.`
    : `${cAuthor} (${cYear}) '${cTitle}', ${cSource}.`;

  const bookCard = (b: Book) => (
    <article key={b.id} className={`${cardCls} flex flex-col`}>
      <div className="flex items-start justify-between gap-2">
        <span className="text-3xl" aria-hidden>{b.emoji}</span>
        <span className="rounded-full bg-emerald-500/15 px-2.5 py-1 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">FREE</span>
      </div>
      <h2 className="mt-2 font-display text-base font-bold leading-snug text-horizon-text">{b.title}</h2>
      <p className="text-xs font-semibold text-horizon-subtext">{b.author} • {b.year}</p>
      <p className="mt-2 flex-1 text-sm leading-relaxed text-horizon-subtext">{b.about}</p>
      <p className="mt-2 text-[11px] font-semibold text-horizon-subtext">{b.category} • via {b.source}</p>
      {b.id in mine && (
        <div className="mt-3">
          <div className="flex items-center justify-between text-[11px] font-bold text-horizon-subtext">
            <span>Reading progress</span><span>{mine[b.id]}%{mine[b.id] >= 100 ? ' 🏆 Finished' : ''}</span>
          </div>
          <input type="range" min={0} max={100} step={5} value={mine[b.id]} aria-label={`Progress for ${b.title}`}
            onChange={(e) => setMine((m) => ({ ...m, [b.id]: +e.target.value }))}
            className="w-full accent-violet-600" />
        </div>
      )}
      <div className="mt-3 flex gap-2">
        {b.source === 'Project Gutenberg' ? (
          <>
            <button type="button" onClick={() => openReader(b)}
              className="ai-gradient-bg inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-xs font-bold text-white shadow-md shadow-violet-500/30">
              <BookOpen className="h-4 w-4" /> Read Here
            </button>
            <a href={`${import.meta.env.BASE_URL}books/${b.id}.txt`} download={`${b.title}.txt`}
              aria-label={`Download ${b.title}`}
              className="inline-flex items-center gap-1 rounded-xl border border-horizon-border px-3 text-xs font-bold text-horizon-text">
              <Download className="h-4 w-4" />
            </a>
          </>
        ) : (
          <a href={b.url} target="_blank" rel="noopener noreferrer" onClick={() => trackToolUsage('Book Read')}
            className="ai-gradient-bg inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-xs font-bold text-white shadow-md shadow-violet-500/30">
            <BookOpen className="h-4 w-4" /> Read / Download PDF <ExternalLink className="h-3 w-3" />
          </a>
        )}
        {b.id in mine ? (
          <button type="button" aria-label={`Remove ${b.title} from my library`}
            onClick={() => setMine((m) => { const n = { ...m }; delete n[b.id]; return n; })}
            className="rounded-xl bg-red-500/10 px-3 text-red-600"><Trash2 className="h-4 w-4" /></button>
        ) : (
          <button type="button" onClick={() => { setMine((m) => ({ ...m, [b.id]: 0 })); setNotice(`"${b.title}" added to My Library.`); }}
            className="inline-flex items-center gap-1 rounded-xl border border-horizon-border px-3 text-xs font-bold text-horizon-text">
            <BookMarked className="h-4 w-4" /> Save
          </button>
        )}
      </div>
    </article>
  );

  return (
    <PageTransition>
      <SEO title="Free Books Library — Classics & University Textbooks"
        description="Read free classic books from Project Gutenberg and free peer-reviewed OpenStax university textbooks. Save your library, track reading progress, and generate APA/MLA/Harvard citations."
        path="/books" />
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <h1 className="font-display text-3xl font-extrabold text-horizon-text">Free Books <span className="ai-gradient-text">Library</span></h1>
        <p className="mt-1 text-sm text-horizon-subtext">
          {BOOKS.length} real free books — world classics and university textbooks — classics open right here on this site. No payment, ever.
        </p>
        {notice && <p className="mt-3 rounded-xl bg-violet-500/10 p-3 text-xs font-semibold text-violet-700 dark:text-violet-300">{notice}</p>}

        <div className="mt-5 flex flex-wrap gap-2">
          {([['library', '📚 Library'], ['mine', `🔖 My Library (${myBooks.length})`], ['citation', '📝 Citation Maker']] as const).map(([id, label]) => (
            <button key={id} type="button" onClick={() => setTab(id)}
              className={`rounded-full px-4 py-2 text-xs font-semibold transition-all ${tab === id ? 'ai-gradient-bg text-white shadow-md shadow-violet-500/30' : 'bg-horizon-surface text-horizon-subtext shadow-card hover:text-horizon-text'}`}>
              {label}
            </button>
          ))}
          {finished > 0 && <span className="rounded-full bg-amber-500/15 px-3.5 py-2 text-xs font-bold text-amber-700 dark:text-amber-300">🏆 {finished} finished</span>}
        </div>

        {tab !== 'citation' && (
          <>
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              <div className="relative sm:col-span-2">
                <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-horizon-subtext" />
                <input className={`${inputCls} pl-10`} placeholder="Search title or author…" value={search} onChange={(e) => setSearch(e.target.value)} />
              </div>
              <select className={inputCls} value={cat} onChange={(e) => setCat(e.target.value)}>
                {CATS.map((c) => <option key={c} value={c}>{c === 'ALL' ? 'All categories' : c}</option>)}
              </select>
            </div>
            {tab === 'mine' && myBooks.length === 0 ? (
              <div className="mt-6 rounded-2xl border border-dashed border-horizon-border bg-horizon-surface p-8 text-center">
                <Library className="mx-auto h-8 w-8 text-violet-400" />
                <p className="mt-2 text-sm text-horizon-subtext">Your library is empty. Tap Save on any book to add it here and track your reading progress.</p>
              </div>
            ) : (
              <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {(tab === 'mine' ? myBooks.filter((b) => visible.includes(b)) : visible).map(bookCard)}
              </div>
            )}
            {visible.length === 0 && tab === 'library' && (
              <p className="mt-6 text-center text-sm text-horizon-subtext">No books match your search.</p>
            )}
          </>
        )}

        {tab === 'citation' && (
          <div className="mt-6 grid items-start gap-6 lg:grid-cols-2">
            <div className={cardCls}>
              <h2 className="font-display text-lg font-bold text-horizon-text">📝 Citation Maker</h2>
              <p className="mt-1 text-sm text-horizon-subtext">For essays and assignments. Pick a style, fill the details, copy.</p>
              <div className="mt-3 flex gap-2">
                {(['APA', 'MLA', 'Harvard'] as const).map((s) => (
                  <button key={s} type="button" onClick={() => setStyle(s)}
                    className={`rounded-full px-4 py-1.5 text-xs font-bold ${style === s ? 'ai-gradient-bg text-white' : 'bg-horizon-muted text-horizon-subtext'}`}>{s}</button>
                ))}
              </div>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <label className="text-xs font-bold text-horizon-subtext">Author<input className={`${inputCls} mt-1`} value={cAuthor} onChange={(e) => setCAuthor(e.target.value)} /></label>
                <label className="text-xs font-bold text-horizon-subtext">Year<input className={`${inputCls} mt-1`} value={cYear} onChange={(e) => setCYear(e.target.value)} /></label>
                <label className="text-xs font-bold text-horizon-subtext">Title<input className={`${inputCls} mt-1`} value={cTitle} onChange={(e) => setCTitle(e.target.value)} /></label>
                <label className="text-xs font-bold text-horizon-subtext">Source / Publisher<input className={`${inputCls} mt-1`} value={cSource} onChange={(e) => setCSource(e.target.value)} /></label>
              </div>
              <p className="mt-4 rounded-2xl bg-horizon-muted/60 p-4 text-sm font-semibold leading-relaxed text-horizon-text">{citation}</p>
              <div className="mt-3 flex gap-2">
                <button type="button" onClick={() => { void navigator.clipboard?.writeText(citation); setNotice('Citation copied.'); }}
                  className="ai-gradient-bg inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold text-white shadow-md shadow-violet-500/30">
                  <Copy className="h-4 w-4" /> Copy
                </button>
                <button type="button" onClick={() => setRefs((r) => [...r, citation])}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-horizon-border px-4 py-2.5 text-xs font-bold text-horizon-text">
                  <Check className="h-4 w-4" /> Add to Reference List
                </button>
              </div>
            </div>
            <div className={cardCls}>
              <h2 className="font-display text-base font-bold text-horizon-text">Reference List ({refs.length})</h2>
              {refs.length === 0
                ? <p className="mt-2 text-sm text-horizon-subtext">Add citations and build your assignment reference list here.</p>
                : <>
                    <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-relaxed text-horizon-subtext">
                      {refs.map((r, i) => <li key={i}>{r}</li>)}
                    </ol>
                    <div className="mt-4 flex gap-2">
                      <button type="button" onClick={() => { void navigator.clipboard?.writeText(refs.join('\n')); setNotice('Reference list copied.'); }}
                        className="ai-gradient-bg inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold text-white shadow-md shadow-violet-500/30">
                        <Copy className="h-4 w-4" /> Copy All
                      </button>
                      <button type="button" onClick={() => setRefs([])}
                        className="rounded-xl bg-red-500/10 px-4 py-2.5 text-xs font-bold text-red-600">Clear</button>
                    </div>
                  </>}
            </div>
          </div>
        )}
      </div>

      {reading && (
        <div className="fixed inset-0 z-50 flex flex-col bg-horizon-bg">
          <div className="flex items-center justify-between gap-2 border-b border-horizon-border bg-horizon-surface px-4 py-3">
            <div className="min-w-0">
              <p className="truncate font-display text-sm font-bold text-horizon-text">{reading.emoji} {reading.title}</p>
              <p className="text-[11px] text-horizon-subtext">{reading.author} • {reading.year} • Project Gutenberg</p>
            </div>
            <div className="flex shrink-0 items-center gap-1.5">
              <button type="button" aria-label="Smaller text" onClick={() => setFontSize((f) => Math.max(14, f - 1))}
                className="rounded-lg border border-horizon-border px-2.5 py-1.5 text-xs font-bold text-horizon-text">A-</button>
              <button type="button" aria-label="Bigger text" onClick={() => setFontSize((f) => Math.min(24, f + 1))}
                className="rounded-lg border border-horizon-border px-2.5 py-1.5 text-sm font-bold text-horizon-text">A+</button>
              <a href={`${import.meta.env.BASE_URL}books/${reading.id}.txt`} download={`${reading.title}.txt`}
                aria-label="Download this book"
                className="rounded-lg border border-horizon-border px-2.5 py-1.5 text-horizon-text"><Download className="h-4 w-4" /></a>
              <button type="button" aria-label="Close reader" onClick={() => setReading(null)}
                className="rounded-lg bg-red-500/10 px-2.5 py-1.5 text-red-600"><X className="h-4 w-4" /></button>
            </div>
          </div>
          <div className="flex-1 overflow-y-auto px-4 py-6"
            onScroll={(e) => {
              const el = e.currentTarget;
              const pct = Math.round((el.scrollTop / Math.max(1, el.scrollHeight - el.clientHeight)) * 100);
              setMine((m) => (reading.id in m ? { ...m, [reading.id]: Math.max(m[reading.id], Math.min(100, pct)) } : m));
            }}>
            <div className="mx-auto max-w-2xl">
              {!readText && !readError && <p className="text-center text-sm text-horizon-subtext">Loading book…</p>}
              {readError && <p className="text-center text-sm font-semibold text-red-600">{readError}</p>}
              {readText && readText
                .replace(/\[Illustration[^\]]*\]/gs, '').replace(/^\s*\]\s*$/gm, '').replace(/_([^_]+)_/g, '$1')
                .split(/\n\s*\n/).slice(0, 4000).map((para, i) => {
                  const t = para.replace(/\s+/g, ' ').trim();
                  if (!t) return null;
                  const isChapter = /^(chapter|letter|part|book|section|canto)\s+([0-9]+|[ivxlc]+)\.?$/i.test(t) || /^[A-Z][A-Z .,'-]{4,60}$/.test(t);
                  return isChapter
                    ? <h3 key={i} className="mb-4 mt-8 text-center font-display font-extrabold text-horizon-text" style={{ fontSize: fontSize + 5 }}>{t}</h3>
                    : <p key={i} className="mb-4 leading-relaxed text-horizon-text" style={{ fontSize }}>{t}</p>;
                })}
            </div>
          </div>
        </div>
      )}
    </PageTransition>
  );
};
