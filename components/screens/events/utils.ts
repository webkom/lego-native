import { EventDigestItem, EventType } from '@/components/screens/event/types';
import { EventFilters } from '@/lib/atoms/event-filter-atom';
import { format, isAfter, isThisWeek, subMonths } from 'date-fns';

export type EventSection = {
  title: string;
  data: EventDigestItem[];
};

export function getEventsQuery(filters: EventFilters) {
  const today = new Date();
  const formattedToday = format(today, 'y-M-d');

  return {
    exclude_event_type: EventType.INTEREST_EVENT,
    // Don't ask me why, but this is how they handle filtering of prior events in the frontend
    date_after: filters.show_earlier ? format(subMonths(today, 1), 'y-M-d') : formattedToday,
    date_before: filters.show_earlier ? formattedToday : undefined,
    ordering: '-start_time',
  };
}

export function buildEventSections(
  pages: readonly { results: readonly EventDigestItem[] }[] | undefined,
  filters: EventFilters
): EventSection[] {
  if (!pages) return [];

  const now = new Date();
  const seen = new Set<number>();
  const earlier: EventDigestItem[] = [];
  const thisWeek: EventDigestItem[] = [];
  const later: EventDigestItem[] = [];

  const { show_earlier, ...eventTypeFilters } = filters;
  const includedEventTypes = new Set(
    Object.entries(eventTypeFilters)
      .filter(([, enabled]) => enabled)
      .map(([key]) => key)
  );
  const hasEventTypeFilter = includedEventTypes.size > 0;

  for (const page of pages) {
    for (const item of page.results) {
      if (hasEventTypeFilter && !includedEventTypes.has(item.eventType)) continue;
      if (seen.has(item.id)) continue;
      seen.add(item.id);

      const startDate = new Date(item.startTime);
      if (!isAfter(startDate, now) && show_earlier) {
        earlier.push(item);
      } else if (isThisWeek(startDate, { weekStartsOn: 1 })) {
        thisWeek.push(item);
      } else {
        later.push(item);
      }
    }
  }

  const sections: EventSection[] = [];
  if (earlier.length > 0) sections.push({ title: 'Tidligere', data: earlier });
  if (thisWeek.length > 0) sections.push({ title: 'Denne uken', data: thisWeek });
  if (later.length > 0) sections.push({ title: 'Senere', data: later });
  return sections;
}
