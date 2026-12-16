/**
 * The date finder: pick an activity, a window (default today → +60 days, up to
 * a year), and optionally one saved person, then rank the days best-first for
 * every chart. Everything runs on the stored profile chart with no network. The
 * range is clamped to the engine's supported span before the search, so a wide
 * or out-of-bounds request comes back trimmed with a note, never a crash.
 * Opened with `?activity=<key>` (Ahead's Plan something), it starts on that
 * activity with the default window already searched.
 */

"use client";

import { useMemo, useState } from "react";
import { ACTIVITY_KEYS, type ActivityKey } from "@daymaster/bazi-engine";
import {
  addDays,
  dateFinderChartLabels,
  dateFinderVerdictSeedBase,
  findDatesFor,
  MAX_DATE,
  MIN_DATE,
  todayLabel,
  type DateSearch
} from "@daymaster/presentation";
import { Button } from "@/components/button";
import { ActivityPicker } from "@/components/dates/activity-picker";
import { DateResults } from "@/components/dates/date-results";
import { ChoicePill } from "@/components/plain/choice-pill";
import { loadActivePersonId, loadPeople } from "@/lib/store";
import type { StoredProfile } from "@/lib/store-types";

const DEFAULT_SPAN_DAYS = 60;
/** "Just me" — the sentinel for searching the profile chart alone. */
const JUST_ME = "me";

const dateFieldClass = "field-input";

interface Props {
  profile: StoredProfile;
}

/** The activity a link asked for, if it names one. Rendered client-side only (under ProfileGate). */
function activityFromQuery(): ActivityKey | null {
  const value = new URLSearchParams(window.location.search).get("activity");
  return ACTIVITY_KEYS.find((key) => key === value) ?? null;
}

export function DateFinder({ profile }: Props) {
  const today = todayLabel();
  const people = useMemo(() => loadPeople(), []);

  const [initialActivity] = useState(activityFromQuery);
  const [activity, setActivity] = useState<ActivityKey | null>(initialActivity);
  const [start, setStart] = useState(today);
  const [end, setEnd] = useState(() => addDays(today, DEFAULT_SPAN_DAYS));
  const [personId, setPersonId] = useState<string>(() => {
    const active = loadActivePersonId();
    return active !== null && people.some((person) => person.id === active) ? active : JUST_ME;
  });
  const [search, setSearch] = useState<DateSearch | null>(() => {
    if (initialActivity === null) {
      return null;
    }
    const initialPerson = people.find((candidate) => candidate.id === loadActivePersonId()) ?? null;
    return findDatesFor(profile, initialActivity, today, addDays(today, DEFAULT_SPAN_DAYS), initialPerson);
  });
  const [error, setError] = useState<string | null>(null);

  const person = personId === JUST_ME ? null : people.find((p) => p.id === personId) ?? null;

  function run() {
    if (activity === null) {
      setError("Pick what the day is for first.");
      setSearch(null);
      return;
    }
    if (end < start) {
      setError("The end date is before the start date. Check the dates.");
      setSearch(null);
      return;
    }
    setError(null);
    try {
      setSearch(findDatesFor(profile, activity, start, end, person));
    } catch {
      // The range was clamped before the call, so this only fires on truly
      // unexpected input; show a recoverable message rather than crashing.
      setError("We couldn't search that window. Try a shorter range.");
      setSearch(null);
    }
  }

  const chartLabels = dateFinderChartLabels(person?.name ?? null);
  const verdictSeedBase = dateFinderVerdictSeedBase(profile, activity, person?.id ?? null);

  return (
    <div className="flex flex-col gap-10">
      <div className="flex flex-col gap-5">
        <p className="text-[16px] leading-relaxed text-ink-soft">
          Pick what you&rsquo;re planning and a window to look in. Days are ranked for your chart
          {people.length > 0 ? ", and anyone you add" : ""} — best first.
        </p>

        {/* The question, held together on one frosted panel; raised so the open activity list paints over the results. */}
        <div className="panel relative z-10 flex flex-col gap-6 p-5">
          <ActivityPicker value={activity} onChange={setActivity} />

          <fieldset className="flex flex-col gap-3">
            <legend className="kicker mb-3">Between</legend>
            <div className="flex items-end gap-3">
              <label className="flex min-w-0 flex-1 flex-col gap-1.5">
                <span className="text-[13px] font-medium text-ink-soft">From</span>
                <input
                  type="date"
                  value={start}
                  min={MIN_DATE}
                  max={MAX_DATE}
                  onChange={(event) => setStart(event.target.value)}
                  className={dateFieldClass}
                />
              </label>
              <label className="flex min-w-0 flex-1 flex-col gap-1.5">
                <span className="text-[13px] font-medium text-ink-soft">To</span>
                <input
                  type="date"
                  value={end}
                  min={start}
                  max={MAX_DATE}
                  onChange={(event) => setEnd(event.target.value)}
                  className={dateFieldClass}
                />
              </label>
            </div>
            <p className="text-[12px] text-ink-soft">A search covers up to one year.</p>
          </fieldset>

          {people.length > 0 && (
            <fieldset className="flex flex-col">
              <legend className="kicker mb-3">Reading for</legend>
              <div className="flex flex-wrap gap-2">
                <ChoicePill selected={personId === JUST_ME} onClick={() => setPersonId(JUST_ME)}>
                  Just me
                </ChoicePill>
                {people.map((candidate) => (
                  <ChoicePill
                    key={candidate.id}
                    selected={personId === candidate.id}
                    onClick={() => setPersonId(candidate.id)}
                  >
                    {candidate.name}
                  </ChoicePill>
                ))}
              </div>
            </fieldset>
          )}

          <Button className="w-full" onClick={run}>
            Find days
          </Button>

          {error && (
            <p role="alert" className="text-[14px] text-ink">
              {error}
            </p>
          )}
        </div>
      </div>

      {search && (
        <section className="flex flex-col gap-4">
          <h2 className="text-[1.75rem] font-medium leading-[1.08] tracking-[-0.03em] text-ink">Best days</h2>
          {search.clampedNote && <p className="text-[13px] text-ink-soft">{search.clampedNote}</p>}
          <DateResults
            candidates={search.candidates}
            chartLabels={chartLabels}
            verdictSeedBase={verdictSeedBase}
          />
        </section>
      )}
    </div>
  );
}
