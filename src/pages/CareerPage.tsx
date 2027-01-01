import React, { useMemo, useState } from 'react';
import {
  Bookmark,
  Briefcase,
  Building2,
  ExternalLink,
  Globe,
  MapPin,
  Search,
  SlidersHorizontal,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { JobOpportunity } from '../types';
import { SEO } from '../components/SEO';
import { PageTransition, StaggerGrid, StaggerItem } from '../components/MotionPrimitives';
import { Badge, Button, Card, PageContainer } from '../components/ui';

export const CareerPage: React.FC = () => {
  const { jobs, savedJobStatuses, updateJobStatus, trackToolUsage } = useApp();
  const [query, setQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [countryFilter, setCountryFilter] = useState('ALL');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [sortBy, setSortBy] = useState<'default' | 'org' | 'country'>('default');

  const categories = useMemo(
    () => ['ALL', ...Array.from(new Set(jobs.map((j) => j.category)))],
    [jobs]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = jobs.filter((j) => {
      const matchQuery =
        !q ||
        j.title.toLowerCase().includes(q) ||
        j.organization.toLowerCase().includes(q) ||
        j.category.toLowerCase().includes(q);
      const matchType = typeFilter === 'ALL' || j.type === typeFilter;
      const matchCountry = countryFilter === 'ALL' || j.country === countryFilter;
      const matchCategory = categoryFilter === 'ALL' || j.category === categoryFilter;
      return matchQuery && matchType && matchCountry && matchCategory;
    });

    if (sortBy === 'org') return [...list].sort((a, b) => a.organization.localeCompare(b.organization));
    if (sortBy === 'country') return [...list].sort((a, b) => a.country.localeCompare(b.country));
    return list;
  }, [jobs, query, typeFilter, countryFilter, categoryFilter, sortBy]);

  const trackedCounts = useMemo(() => {
    const vals = Object.values(savedJobStatuses);
    return {
      saved: vals.filter((v) => v === 'Saved').length,
      applied: vals.filter((v) => v === 'Applied').length,
      interview: vals.filter((v) => v === 'Interview').length,
      offer: vals.filter((v) => v === 'Offer').length,
    };
  }, [savedJobStatuses]);

  const resetFilters = () => {
    setQuery('');
    setTypeFilter('ALL');
    setCountryFilter('ALL');
    setCategoryFilter('ALL');
    setSortBy('default');
  };

  return (
    <PageTransition>
      <SEO
        title="Career, Internships & Bangladesh Govt Jobs"
        description="Discover verified international internships, remote jobs, graduate positions, and Bangladesh Government job circulars with an integrated application tracker."
        path="/career"
      />

      <PageContainer>
        {/* Premium Job Discovery Hero */}
        <section className="rounded-3xl border border-horizon-border bg-horizon-surface p-6 shadow-card sm:p-8 lg:p-10">
          <div className="max-w-3xl">
            <Badge variant="primary">Global & Bangladesh Career Discovery</Badge>
            <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-horizon-text sm:text-4xl">
              Find Verified Internships, Graduate Roles & Govt Jobs
            </h1>
            <p className="mt-2.5 text-sm leading-relaxed text-horizon-subtext sm:text-base">
              Search official career portals across Bangladesh and international destinations, track
              your application status, and apply directly with zero middlemen.
            </p>
          </div>

          {/* Large Unified Search Bar */}
          <div className="mt-6 grid gap-2.5 rounded-2xl border border-horizon-border bg-horizon-bg p-2.5 md:grid-cols-12">
            <div className="relative md:col-span-5">
              <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-horizon-subtext" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search role, organization, or skill..."
                className="w-full rounded-xl border border-transparent bg-horizon-surface py-2.5 pl-10 pr-3 text-xs text-horizon-text placeholder:text-horizon-subtext focus:border-horizon-primary focus:outline-none"
              />
            </div>

            <div className="relative md:col-span-3">
              <MapPin className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-horizon-subtext" />
              <select
                aria-label="Location Filter"
                value={countryFilter}
                onChange={(e) => setCountryFilter(e.target.value)}
                className="w-full rounded-xl border border-transparent bg-horizon-surface py-2.5 pl-9 pr-3 text-xs font-medium text-horizon-text focus:border-horizon-primary focus:outline-none"
              >
                <option value="ALL">All Locations</option>
                <option value="BD">Bangladesh</option>
                <option value="GLOBAL">Global / Remote</option>
                <option value="UK">United Kingdom</option>
                <option value="DE">Germany</option>
              </select>
            </div>

            <div className="relative md:col-span-3">
              <Briefcase className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-horizon-subtext" />
              <select
                aria-label="Job Type Filter"
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="w-full rounded-xl border border-transparent bg-horizon-surface py-2.5 pl-9 pr-3 text-xs font-medium text-horizon-text focus:border-horizon-primary focus:outline-none"
              >
                <option value="ALL">All Job Types</option>
                <option value="Internship">Internship</option>
                <option value="Remote">Remote</option>
                <option value="Part-Time">Part-Time</option>
                <option value="Graduate">Graduate Position</option>
                <option value="BD Govt Job">Bangladesh Govt Job</option>
              </select>
            </div>

            <div className="md:col-span-1">
              <Button
                type="button"
                onClick={() => trackToolUsage('Career Search')}
                className="h-full w-full py-2.5"
              >
                Search
              </Button>
            </div>
          </div>

          {/* Popular Categories & Tracker Summary */}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoryFilter(cat)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                    categoryFilter === cat
                      ? 'bg-horizon-primary text-white'
                      : 'bg-horizon-muted text-horizon-subtext hover:text-horizon-text'
                  }`}
                >
                  {cat === 'ALL' ? 'All Categories' : cat}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-3 text-xs text-horizon-subtext">
              <span>
                Saved: <strong className="font-mono text-horizon-text">{trackedCounts.saved}</strong>
              </span>
              <span>
                Applied: <strong className="font-mono text-horizon-primary">{trackedCounts.applied}</strong>
              </span>
              <span>
                Interview:{' '}
                <strong className="font-mono text-horizon-emerald">{trackedCounts.interview}</strong>
              </span>
            </div>
          </div>
        </section>

        {/* Results Header & Sorting */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs font-medium text-horizon-subtext">
            Showing <strong className="font-mono text-horizon-text">{filtered.length}</strong> verified
            career portals
          </p>
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-3.5 w-3.5 text-horizon-subtext" />
            <select
              aria-label="Sort Opportunities"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              className="rounded-lg border border-horizon-border bg-horizon-surface px-3 py-1.5 text-xs font-medium text-horizon-text"
            >
              <option value="default">Sort: Recommended</option>
              <option value="org">Sort: Organization (A–Z)</option>
              <option value="country">Sort: Country</option>
            </select>
          </div>
        </div>

        {/* Scannable Job Listing Cards */}
        {filtered.length === 0 ? (
          <Card className="mt-4 py-12 text-center">
            <Globe className="mx-auto h-8 w-8 text-horizon-subtext" />
            <h2 className="mt-3 font-display text-base font-bold text-horizon-text">
              No matching opportunities found
            </h2>
            <p className="mt-1 text-xs text-horizon-subtext">
              Try clearing your search keywords or switching location filters.
            </p>
            <Button variant="outline" onClick={resetFilters} className="mt-4">
              Reset All Filters
            </Button>
          </Card>
        ) : (
          <StaggerGrid className="mt-4 space-y-3.5">
            {filtered.map((job) => {
              const status = savedJobStatuses[job.id];
              const isSaved = Boolean(status);
              return (
                <StaggerItem key={job.id}>
                  <Card hoverable className="p-5 sm:p-6">
                    <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                      <div className="flex items-start gap-4">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-horizon-border bg-horizon-muted font-display text-sm font-bold text-horizon-primary">
                          {job.organization.slice(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <Badge variant={job.type === 'BD Govt Job' ? 'accent' : 'primary'}>
                              {job.type}
                            </Badge>
                            <Badge variant="neutral">{job.country}</Badge>
                            <span className="text-[11px] text-horizon-subtext">{job.category}</span>
                          </div>
                          <h2 className="mt-2 font-display text-base font-bold text-horizon-text sm:text-lg">
                            {job.title}
                          </h2>
                          <p className="mt-0.5 flex items-center gap-1.5 text-xs text-horizon-subtext">
                            <Building2 className="h-3.5 w-3.5" /> {job.organization}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2.5 md:shrink-0">
                        <button
                          type="button"
                          onClick={() => updateJobStatus(job.id, isSaved ? undefined : 'Saved')}
                          className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
                            isSaved
                              ? 'border-horizon-primary/40 bg-horizon-primary/10 text-horizon-primary'
                              : 'border-horizon-border bg-horizon-bg text-horizon-subtext hover:text-horizon-text'
                          }`}
                        >
                          <Bookmark className="h-3.5 w-3.5" />
                          {isSaved ? 'Saved' : 'Save'}
                        </button>

                        <select
                          aria-label={`Application status for ${job.title}`}
                          value={status || ''}
                          onChange={(e) =>
                            updateJobStatus(
                              job.id,
                              (e.target.value || undefined) as JobOpportunity['status']
                            )
                          }
                          className="rounded-xl border border-horizon-border bg-horizon-bg px-3 py-2 text-xs font-medium text-horizon-text"
                        >
                          <option value="">Track Status...</option>
                          <option value="Saved">Saved</option>
                          <option value="Applied">Applied</option>
                          <option value="Interview">Interview</option>
                          <option value="Offer">Offer</option>
                        </select>

                        <a
                          href={job.officialUrl}
                          target="_blank"
                          rel="noreferrer"
                          onClick={() => trackToolUsage('Career Official Portal Click')}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-horizon-primary px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                        >
                          Official Portal <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      </div>
                    </div>
                  </Card>
                </StaggerItem>
              );
            })}
          </StaggerGrid>
        )}
      </PageContainer>
    </PageTransition>
  );
};
