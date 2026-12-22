import { components } from '@/lib/types/schema';

export type DetailedEvent = components['schemas']['EventReadUserDetailed'];

type Event = components['schemas']['EventRead'];
export type EventDigestItem = Pick<
  Event,
  'id' | 'title' | 'startTime' | 'eventType' | 'eventStatusType' | 'activationTime' | 'isAdmitted'
> &
  Partial<Pick<Event, 'totalCapacity' | 'registrationCount' | 'cover' | 'location' | 'userReg'>>;

export enum EventType {
  ALTERNATIVE_PRESENTATION = 'alternative_presentation',
  BREAKFAST_TALK = 'breakfast_talk',
  COMPANY_PRESENTATION = 'company_presentation',
  COURSE = 'course',
  EVENT = 'event',
  INTEREST_EVENT = 'interest_event',
  NEXUS_EVENT = 'nexus_event',
  LUNCH_PRESENTATION = 'lunch_presentation',
  OTHER = 'other',
  PARTY = 'party',
  SOCIAL = 'social',
  GALA = 'gala',
}
