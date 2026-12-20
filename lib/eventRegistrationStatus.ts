import { format, isPast } from 'date-fns';
import { nb } from 'date-fns/locale';
import type { EventDigestItem } from '@/components/screens/event/types';

export type EventRegistrationStatus =
  | { kind: 'admitted' }
  | { kind: 'waitlisted' }
  | { kind: 'open' }
  | { kind: 'tba' }
  | { kind: 'opens_at'; activationTime: string; isOpen: boolean }
  | { kind: 'unavailable' };

type EventRegistrationStatusInput = Pick<
  EventDigestItem,
  'eventStatusType' | 'activationTime' | 'isAdmitted' | 'userReg'
>;

type RuntimeUserReg = {
  status?: string | null;
  pool?: unknown;
};

function hasWaitlistRegistration(userReg: unknown): boolean {
  if (!userReg) return false;

  if (typeof userReg === 'object') {
    const reg = userReg as RuntimeUserReg;
    if (reg.status && reg.status !== 'SUCCESS_REGISTER') {
      return false;
    }
    return !reg.pool;
  }

  return true;
}

/**
 * Derives the current user's registration status for an event purely from the
 * event data, without relying on assumptions about which screen renders it.
 */
export function getEventRegistrationStatus({
  eventStatusType,
  activationTime,
  isAdmitted,
  userReg,
}: EventRegistrationStatusInput): EventRegistrationStatus {
  if (eventStatusType === 'OPEN') {
    return { kind: 'open' };
  }

  if (isAdmitted) {
    return { kind: 'admitted' };
  }

  if (eventStatusType === 'NORMAL' && hasWaitlistRegistration(userReg)) {
    return { kind: 'waitlisted' };
  }

  if (eventStatusType === 'INFINITE') {
    return { kind: 'open' };
  }

  if (eventStatusType === 'TBA') {
    return { kind: 'tba' };
  }

  if (activationTime) {
    return {
      kind: 'opens_at',
      activationTime,
      isOpen: isPast(new Date(activationTime)),
    };
  }

  return { kind: 'unavailable' };
}

export function formatEventRegistrationStatus(
  status: EventRegistrationStatus,
  { isPastEvent = false }: { isPastEvent?: boolean } = {}
): string {
  switch (status.kind) {
    case 'admitted':
      return 'Påmeldt';
    case 'waitlisted':
      return 'På venteliste';
    case 'open':
      return 'Åpent for alle';
    case 'tba':
      return `Påmelding ${isPastEvent ? 'ble' : 'er'} ikke bestemt`;
    case 'opens_at':
      return `Påmelding ${status.isOpen ? 'åpnet' : 'åpner'} ${format(
        new Date(status.activationTime),
        'd. LLL HH:mm',
        { locale: nb }
      )}`;
    case 'unavailable':
      return 'Du kan ikke melde deg på';
  }
}
