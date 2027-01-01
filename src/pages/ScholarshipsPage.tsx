import React, { useMemo, useState } from 'react';
import { Bell, Bookmark, CheckCircle2, ExternalLink, Search, ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SEO } from '../components/SEO';
import { PageTransition, StaggerGrid, StaggerItem } from '../components/MotionPrimitives';
import { Badge, Card, PageContainer, PageHeader, inputBaseClass } from '../components/ui';

export const ScholarshipsPage: React.FC = () => {
  const { scholarships, savedScholarshipIds, toggleSaveScholarship, trackToolUsage } = useApp();
  const [search, setSearch] = useState('');
  const [countryFilter, setCountryFilter] = useState('ALL');
  const [degreeFilter, setDegreeFilter] = useState('ALL');
  const [fundingFilter, setFundingFilter] = useState('ALL');
  const [myGpa, setMyGpa] = useState<number>(3.4);
  const [reminders, setReminders] = useState<string[]>([]);

  const filtered = useMemo(() => {
    return scholarships.filter((s) => {
      const q = search.toLowerCase();
      const matchSearch =
        !q ||
        s.title.toLowerCase().includes(q) ||
        s.provider.toLowerCase().includes(q) ||
        s.subjects.some((sub) => sub.toLowerCase().includes(q));
      const matchCountry = countryFilter === 'ALL' || s.country === countryFilter;
      const matchDegree = degreeFilter === 'ALL' || s.degreeLevel === degreeFilter;
      const matchFunding = fundingFilter === 'ALL' || s.fundingType === fundingFilter;
      return matchSearch && matchCountry && matchDegree && matchFunding;
    });
  }, [scholarships, search, countryFilter, degreeFilter, fundingFilter]);

  const toggleReminder = (id: string) => {
    setReminders((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
    trackToolUsage('Scholarship Finder');
  };

  return (
    <PageTransition>
      <SEO
        title="Verified Scholarships"
        description="Search verified international and Bangladesh scholarships by country, degree level, funding type, and subject with official application portals."
        path="/scholarships"
      />

      <PageContainer>
        <PageHeader
          badge="Official Portals Only"
          title="Verified Scholarship Finder"
          description="Discover funded opportunities for Bangladeshi and international students with direct official links and eligibility checks."
          actions={
            <div className="flex items-center gap-2 rounded-xl border border-horizon-border bg-horizon-surface px-3.5 py-2 text-xs shadow-sm">
              <ShieldCheck className="h-4 w-4 text-horizon-emerald" />
              <span className="text-horizon-subtext">My GPA:</span>
              <input
                type="number"
                step="0.1"
                min="0"
                max="5"
                value={myGpa}
                onChange={(e) => setMyGpa(Number(e.target.value))}
                className="w-16 rounded-lg border border-horizon-border bg-horizon-bg px-2 py-1 font-mono font-semibold text-horizon-text"
              />
            </div>
          }
        />

        {/* Unified Filter Bar */}
        <Card className="p-4">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <div className="relative lg:col-span-2">
              <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-horizon-subtext" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search scholarship, provider, or subject..."
                className={`${inputBaseClass} pl-10`}
              />
            </div>
            <select
              value={countryFilter}
              onChange={(e) => setCountryFilter(e.target.value)}
              className={inputBaseClass}
            >
              <option value="ALL">All Countries</option>
              <option value="BD">Bangladesh</option>
              <option value="UK">United Kingdom</option>
              <option value="DE">Germany / EU</option>
              <option value="US">United States</option>
              <option value="JP">Japan</option>
            </select>
            <select
              value={degreeFilter}
              onChange={(e) => setDegreeFilter(e.target.value)}
              className={inputBaseClass}
            >
              <option value="ALL">All Degrees</option>
              <option value="Undergraduate">Undergraduate</option>
              <option value="Masters">Masters</option>
              <option value="PhD">PhD</option>
            </select>
            <select
              value={fundingFilter}
              onChange={(e) => setFundingFilter(e.target.value)}
              className={inputBaseClass}
            >
              <option value="ALL">All Funding Types</option>
              <option value="Fully Funded">Fully Funded</option>
              <option value="Partially Funded">Partially Funded</option>
            </select>
          </div>
        </Card>

        {/* Results */}
        <StaggerGrid className="mt-6 grid gap-5 md:grid-cols-2">
          {filtered.map((s) => {
            const isSaved = savedScholarshipIds.includes(s.id);
            const isEligible = myGpa >= s.minGpa;
            const hasReminder = reminders.includes(s.id);
            return (
              <StaggerItem key={s.id}>
                <Card hoverable className="flex h-full flex-col justify-between">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap gap-1.5">
                        <Badge variant="primary">
                          {s.country} • {s.degreeLevel}
                        </Badge>
                        <Badge variant="accent">{s.fundingType}</Badge>
                        {s.isBangladeshFocused && <Badge variant="warning">Bangladesh Focus</Badge>}
                      </div>
                      <span
                        className={`inline-flex items-center gap-1 text-[11px] font-semibold ${
                          isEligible ? 'text-horizon-emerald' : 'text-amber-600'
                        }`}
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        {isEligible ? `GPA Match (>= ${s.minGpa})` : `Min GPA ${s.minGpa}`}
                      </span>
                    </div>

                    <h2 className="mt-3 font-display text-lg font-bold text-horizon-text">
                      {s.title}
                    </h2>
                    <p className="text-xs font-medium text-horizon-subtext">{s.provider}</p>
                    <p className="mt-2 text-xs leading-relaxed text-horizon-subtext">
                      {s.eligibilitySummary}
                    </p>
                    <p className="mt-2 text-xs text-horizon-text">
                      <strong>Deadline:</strong> {s.deadline}
                    </p>
                  </div>

                  <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-horizon-border pt-4">
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => toggleSaveScholarship(s.id)}
                        className={`inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-semibold ${
                          isSaved
                            ? 'bg-horizon-primary text-white'
                            : 'bg-horizon-muted text-horizon-text'
                        }`}
                      >
                        <Bookmark className="h-3.5 w-3.5" />
                        {isSaved ? 'Saved' : 'Save'}
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleReminder(s.id)}
                        className={`inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-semibold ${
                          hasReminder
                            ? 'bg-amber-500/20 text-amber-600'
                            : 'bg-horizon-muted text-horizon-subtext'
                        }`}
                      >
                        <Bell className="h-3.5 w-3.5" />
                        {hasReminder ? 'Reminder On' : 'Remind Me'}
                      </button>
                    </div>
                    <a
                      href={s.officialUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl bg-horizon-emerald px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-600"
                    >
                      Official Portal <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </Card>
              </StaggerItem>
            );
          })}
        </StaggerGrid>
      </PageContainer>
    </PageTransition>
  );
};
