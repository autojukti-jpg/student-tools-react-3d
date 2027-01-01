import React, { useState } from 'react';
import { Briefcase, ExternalLink } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { JobOpportunity } from '../types';
import { SEO } from '../components/SEO';
import { PageTransition } from '../components/MotionPrimitives';

export const CareerPage: React.FC = () => {
  const { jobs, savedJobStatuses, updateJobStatus } = useApp();
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [countryFilter, setCountryFilter] = useState('ALL');

  const filtered = jobs.filter(
    (j) =>
      (typeFilter === 'ALL' || j.type === typeFilter) &&
      (countryFilter === 'ALL' || j.country === countryFilter)
  );

  return (
    <PageTransition>
      <SEO
        title="Career, Internships & Bangladesh Govt Jobs"
        description="Find verified international internships, remote jobs, graduate opportunities, application tracker, and Bangladesh Government Job portals."
        path="/career"
      />

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <h1 className="font-display text-3xl font-bold text-horizon-text">
          Global Career, Internships & Bangladesh Govt Jobs
        </h1>
        <p className="mt-1 text-sm text-horizon-subtext">
          Verified career portals with a built-in application status tracker.
        </p>

        <div className="mt-6 flex flex-wrap gap-3">
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="rounded-xl border border-horizon-border bg-horizon-surface px-3 py-2 text-xs text-horizon-text"
          >
            <option value="ALL">All Opportunity Types</option>
            <option value="Internship">Internship</option>
            <option value="Remote">Remote</option>
            <option value="Part-Time">Part-Time</option>
            <option value="Graduate">Graduate</option>
            <option value="BD Govt Job">Bangladesh Govt Job</option>
          </select>

          <select
            value={countryFilter}
            onChange={(e) => setCountryFilter(e.target.value)}
            className="rounded-xl border border-horizon-border bg-horizon-surface px-3 py-2 text-xs text-horizon-text"
          >
            <option value="ALL">All Countries</option>
            <option value="BD">Bangladesh</option>
            <option value="GLOBAL">Global / Remote</option>
            <option value="UK">United Kingdom</option>
            <option value="DE">Germany</option>
          </select>
        </div>

        <div className="mt-6 grid gap-5 md:grid-cols-2">
          {filtered.map((job) => {
            const status = savedJobStatuses[job.id];
            return (
              <div
                key={job.id}
                className="flex flex-col justify-between rounded-2xl border border-horizon-border bg-horizon-surface p-6 shadow-card"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`rounded-md px-2.5 py-0.5 text-[11px] font-semibold ${
                        job.type === 'BD Govt Job'
                          ? 'bg-horizon-emerald/15 text-horizon-emerald'
                          : 'bg-horizon-primary/10 text-horizon-primary'
                      }`}
                    >
                      {job.country} • {job.type}
                    </span>
                    <Briefcase className="h-4 w-4 text-horizon-subtext" />
                  </div>
                  <h2 className="mt-3 font-display text-lg font-bold text-horizon-text">
                    {job.title}
                  </h2>
                  <p className="text-xs font-medium text-horizon-subtext">{job.organization}</p>
                  <p className="mt-1 text-xs text-horizon-subtext">Category: {job.category}</p>
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-horizon-border pt-4">
                  <select
                    value={status || ''}
                    onChange={(e) =>
                      updateJobStatus(job.id, e.target.value as JobOpportunity['status'])
                    }
                    className="rounded-lg border border-horizon-border bg-horizon-bg px-2.5 py-1.5 text-xs font-medium text-horizon-text"
                  >
                    <option value="">Track Application...</option>
                    <option value="Saved">Saved</option>
                    <option value="Applied">Applied</option>
                    <option value="Interview">Interview</option>
                    <option value="Offer">Offer</option>
                  </select>

                  <a
                    href={job.officialUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded-lg bg-horizon-primary px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
                  >
                    Official Portal <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </PageTransition>
  );
};
