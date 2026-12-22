import { differenceInMilliseconds, isAfter, isBefore, isValid, subHours } from 'date-fns';

import type { DetailedEvent } from '@/components/screens/event/types';
import type { User } from '@/lib/atoms/user-atom';
import type { components } from '@/lib/types/schema';

export type EventRegistration = components['schemas']['RegistrationReadDetailed'];

/**
 * Runtime shape of a photo consent entry returned on `event.photoConsents`.
 * The generated OpenAPI schema types `photoConsents` as `string`, while the
 * Django serializer actually returns an array of these objects pre-filtered
 * to the event's semester for the current user.
 */
export interface PhotoConsent {
  year: number;
  semester: 'spring' | 'autumn';
  domain: string;
  isConsenting: boolean | null;
  updatedAt?: string | null;
}

/**
 * Runtime shape of a penalty entry on `user.penalties`.
 * The generated OpenAPI schema types `penalties` as `string`, while the
 * backend actually returns an array of penalty objects with a `weight`.
 */
export interface UserPenalty {
  id?: number;
  weight: number;
}

/**
 * High-level explanation of why a user can or cannot register, or what
 * penalty effect applies when they do.
 */
export type RegistrationEligibilityReason =
  | 'none'
  | 'not_authenticated'
  | 'no_registration'
  | 'event_not_ready'
  | 'event_closed'
  | 'unanswered_surveys'
  | 'no_eligible_pool'
  | 'no_photo_consents'
  | 'not_open_yet'
  | 'pending'
  | 'too_many_penalties'
  | 'penalty_induced_delayed_registration';

/**
 * Mirrors lego-webapp's countdown state machine:
 * - `unavailable`: more than 10 minutes left (or no activation time)
 * - `ten_minutes`: <= 10 minutes left; form (feedback) opens
 * - `ninety_seconds`: <= 90 seconds left; captcha opens for pre-solving
 * - `available`: activation time reached (or user is already registered)
 */
export type CountdownPhase = 'available' | 'ninety_seconds' | 'ten_minutes' | 'unavailable';

export interface RegistrationEligibilityInput {
  event?: DetailedEvent;
  user?: Partial<User>;
  registration?: EventRegistration;
  now?: Date;
}

export interface RegistrationEligibility {
  /** User can submit a registration right now. */
  canRegister: boolean;
  /** User has pool access and no hard blockers, so they can register once activationTime arrives. */
  canRegisterLater: boolean;
  /** User is currently registered (pool or waitlist) and allowed to unregister right now. */
  canUnregister: boolean;
  /** True when a hard blocker prevents registration (status, closed, surveys, consent, or no pool access). */
  registrationDisallowed: boolean;
  /** Primary reason describing eligibility or active penalty effect. */
  reason: RegistrationEligibilityReason;
  /** ISO timestamp when registration opens for this user (already includes 3h/12h penalty delay), or null. */
  earliestRegistrationTime: string | null;
  /** Un-delayed ISO timestamp of the user's earliest pool opening (with 3h/12h penalty offset subtracted). */
  baseRegistrationTime: string | null;
  /** True when 1-2 penalties delay this user's registration on a penalty-heeding event. */
  isRegistrationDelayed: boolean;
  /** Number of hours this user's registration is delayed by penalties (0, 3, or 12). */
  penaltyDelayHours: number;
  /** Total active penalty weight for the current user. */
  totalPenalties: number;
  /** True when 3+ penalties force the user straight onto the waiting list. */
  willBeWaitlistedByPenalties: boolean;
  /** True when the user's eligible active pools have no spots left. */
  willBeWaitlistedByCapacity: boolean;
  /** True when signing up now will place the user on the waiting list (for either reason). */
  willBeWaitlisted: boolean;
  /** True when unregistering now will incur a penalty (admitted to a pool and past unregistrationDeadline). */
  willUnregistrationGivePenalty: boolean;
  /** True when current time is past the registration close deadline. */
  isRegistrationClosed: boolean;
  /** True when current time is past the unregistration close deadline. */
  isUnregistrationClosed: boolean;
  /** True when a Celery register/unregister task is currently in flight. */
  isPending: boolean;
  /** True when unanswered mandatory surveys block this user (bypassed if already admitted). */
  hasUnansweredSurveys: boolean;
  /** True when event requires photo consent and the user has not answered all consents for the event's semester. */
  hasMissingPhotoConsent: boolean;
  /** True when the event requires a captcha token to register. */
  requiresCaptcha: boolean;
  /** Current countdown phase leading up to `earliestRegistrationTime`. */
  countdownPhase: CountdownPhase;
}

const TEN_MINUTES_MS = 10 * 60 * 1000;
const NINETY_SECONDS_MS = 90 * 1000;

type RuntimeDetailedEvent = DetailedEvent & {
  waitingRegistrations?: EventRegistration[];
  unansweredSurveys?: number[];
  totalCapacity?: number;
};

type PoolWithRegistrations = DetailedEvent['pools'][number] & {
  registrations?: EventRegistration[];
};

function parseValidDate(value?: string | null): Date | null {
  if (!value) return null;
  const parsed = new Date(value);
  return isValid(parsed) ? parsed : null;
}

/**
 * Checks whether a registration record represents an active (non-unregistered,
 * non-failed) registration.
 */
export function isActiveRegistration(registration: EventRegistration): boolean {
  return (
    registration.status !== 'PENDING_UNREGISTER' &&
    registration.status !== 'SUCCESS_UNREGISTER' &&
    registration.status !== 'FAILURE_REGISTER'
  );
}

/**
 * Reads `event.pendingRegistration` defensively.
 * The generated OpenAPI schema types `pendingRegistration` as `string`, but
 * the backend returns either a registration object or `null`.
 */
export function getPendingRegistration(event?: DetailedEvent): EventRegistration | undefined {
  const raw = (event as { pendingRegistration?: unknown } | undefined)?.pendingRegistration;
  if (raw && typeof raw === 'object' && 'id' in raw) {
    return raw as EventRegistration;
  }
  return undefined;
}

/**
 * Finds the current user's active registration embedded inside the event DTO
 * (`pools[].registrations`, `waitingRegistrations`, or `pendingRegistration`).
 * No separate registrations endpoint call is needed.
 */
export function findUserActiveRegistration(
  event?: DetailedEvent,
  userId?: number | string
): EventRegistration | undefined {
  if (!event || userId == null) return undefined;

  const pendingRegistration = getPendingRegistration(event);
  if (pendingRegistration?.status === 'PENDING_UNREGISTER') {
    return undefined;
  }

  const pools = (event.pools ?? []) as PoolWithRegistrations[];
  const poolRegistrations = pools.flatMap((pool) => pool.registrations ?? []);
  const waitingRegistrations = (event as RuntimeDetailedEvent).waitingRegistrations ?? [];
  const targetUserId = userId.toString();

  const activeMatch = [...poolRegistrations, ...waitingRegistrations].find(
    (registration) =>
      registration.user?.id?.toString() === targetUserId && isActiveRegistration(registration)
  );

  if (activeMatch) {
    return activeMatch;
  }

  if (pendingRegistration && isActiveRegistration(pendingRegistration)) {
    return pendingRegistration;
  }

  return undefined;
}

/**
 * Sums the current user's active penalty weights from `user.penalties`.
 * Note: `schema.d.ts` types `penalties` as `string`, whereas runtime returns
 * an array of `{ weight: number }` objects.
 */
export function getTotalPenalties(user?: Partial<User>): number {
  const rawPenalties = (user as { penalties?: unknown } | undefined)?.penalties;
  if (!Array.isArray(rawPenalties)) {
    return 0;
  }
  return rawPenalties.reduce<number>((sum, penalty) => {
    const weight =
      penalty && typeof penalty === 'object' && 'weight' in penalty
        ? Number((penalty as UserPenalty).weight)
        : 0;
    return sum + (Number.isFinite(weight) ? weight : 0);
  }, 0);
}

/**
 * Maps active penalty points to registration delay hours on penalty-heeding events:
 * - 0 penalties: 0 hours
 * - 1 penalty: 3 hours delay
 * - 2 penalties: 12 hours delay
 * - 3+ penalties: 0 hours delay (no delay; user is sent straight to the waiting list instead)
 */
export function getPenaltyDelayHours(totalPenalties: number, heedPenalties: boolean): number {
  if (!heedPenalties) return 0;
  if (totalPenalties === 1) return 3;
  if (totalPenalties === 2) return 12;
  return 0;
}

/**
 * Only `NORMAL` (pooled) and `INFINITE` (unlimited with registration) events support signup.
 * `OPEN` events require no registration; `TBA` events have not finalized registration yet.
 */
export function isRegistrationSupportedByStatus(event: DetailedEvent): boolean {
  return event.eventStatusType === 'NORMAL' || event.eventStatusType === 'INFINITE';
}

/**
 * Computes when registration closes: `startTime - registrationDeadlineHours`
 * (matching both lego's `Event.registration_close_time` and lego-webapp).
 */
export function getRegistrationCloseTime(event: DetailedEvent): Date | null {
  const startTime = parseValidDate(event.startTime);
  if (startTime && event.registrationDeadlineHours != null) {
    return subHours(startTime, event.registrationDeadlineHours);
  }
  return parseValidDate(event.registrationCloseTime) ?? startTime;
}

/**
 * Registration is closed once current time is strictly after `registrationCloseTime`.
 */
export function isRegistrationClosed(event: DetailedEvent, now: Date = new Date()): boolean {
  const closeTime = getRegistrationCloseTime(event);
  return closeTime ? isAfter(now, closeTime) : false;
}

/**
 * Computes when unregistration closes: `startTime - unregistrationDeadlineHours`
 * (matching both lego's `Event.unregistration_close_time` and lego-webapp).
 */
export function getUnregistrationCloseTime(event: DetailedEvent): Date | null {
  const startTime = parseValidDate(event.startTime);
  if (startTime && event.unregistrationDeadlineHours != null) {
    return subHours(startTime, event.unregistrationDeadlineHours);
  }
  return parseValidDate(event.unregistrationCloseTime) ?? startTime;
}

/**
 * Unregistration is closed once current time is strictly after `unregistrationCloseTime`.
 */
export function isUnregistrationClosed(event: DetailedEvent, now: Date = new Date()): boolean {
  const closeTime = getUnregistrationCloseTime(event);
  return closeTime ? isAfter(now, closeTime) : false;
}

/**
 * Mirrors lego-webapp's `registrationActionUnavailable`:
 * - Unregistered user cannot register after registration closes.
 * - Registered user cannot unregister after unregistration closes.
 * - Neither action is available once both deadlines have passed.
 */
export function isRegistrationActionUnavailable(
  event: DetailedEvent,
  hasRegistration: boolean,
  now: Date = new Date()
): boolean {
  const regClosed = isRegistrationClosed(event, now);
  const unregClosed = isUnregistrationClosed(event, now);
  return (
    (!hasRegistration && regClosed) ||
    (hasRegistration && unregClosed) ||
    (regClosed && unregClosed)
  );
}

/**
 * Reads `event.isAdmitted` defensively.
 * The OpenAPI schema types `isAdmitted` as `string`, whereas runtime returns a boolean.
 */
export function isEventAdmitted(event: DetailedEvent): boolean {
  const raw = (event as { isAdmitted?: unknown }).isAdmitted;
  if (typeof raw === 'boolean') return raw;
  if (typeof raw === 'string') return raw === 'true';
  return Boolean(raw);
}

/**
 * Extracts unanswered mandatory survey IDs from `event.unansweredSurveys`
 * (present on `EventReadAuthUserDetailed` responses from `/api/v1/events/{id}/`).
 */
export function getUnansweredSurveys(event: DetailedEvent): number[] {
  const raw = (event as RuntimeDetailedEvent).unansweredSurveys;
  return Array.isArray(raw) ? raw : [];
}

/**
 * Unanswered mandatory surveys block registration (and also block waitlisted users
 * from unregistering). Users who are already admitted (`event.isAdmitted === true`)
 * bypass this restriction.
 */
export function hasBlockingUnansweredSurveys(event: DetailedEvent): boolean {
  return getUnansweredSurveys(event).length > 0 && !isEventAdmitted(event);
}

/**
 * When `event.useConsent` is true, the user must have answered every photo consent
 * for the event's semester (`isConsenting` must be a boolean — either `true` or `false`
 * counts as answered, while `null` or an empty list blocks registration).
 * Backend pre-filters `event.photoConsents` to the event's semester.
 */
export function hasAnsweredPhotoConsents(event: DetailedEvent): boolean {
  if (!event.useConsent) {
    return true;
  }

  const raw = (event as { photoConsents?: unknown }).photoConsents;
  if (!Array.isArray(raw) || raw.length === 0) {
    return false;
  }

  return raw.every(
    (consent) =>
      consent != null &&
      typeof consent === 'object' &&
      typeof (consent as PhotoConsent).isConsenting === 'boolean'
  );
}

/**
 * Returns the event's semester (`spring` = Jan-Jul, `autumn` = Aug-Dec) derived from
 * `event.startTime`, matching lego-webapp's `getEventSemesterFromStartTime`.
 */
export function getEventSemester(startTime?: string | null): {
  year: number;
  semester: 'spring' | 'autumn';
  label: string;
} | null {
  const date = parseValidDate(startTime);
  if (!date) return null;
  const year = date.getFullYear();
  // 0-indexed months: > 6 means August (7) through December (11)
  const semester = date.getMonth() > 6 ? 'autumn' : 'spring';
  const label = `${semester === 'spring' ? 'våren' : 'høsten'} ${year}`;
  return { year, semester, label };
}

/**
 * Returns the user's effective registration opening timestamp (`event.activationTime`)
 * when registration is supported by the event status, otherwise `null`.
 *
 * Domain note: The backend computes `activationTime` as `min(pool.activationDate)` across
 * pools whose `permissionGroups` intersect the user's groups, with penalty delay (+3h/+12h)
 * already applied when `heedPenalties` is true. It returns `null` when the user has no
 * eligible pool or is already admitted.
 */
export function getEarliestRegistrationTime(event: DetailedEvent): string | null {
  if (!isRegistrationSupportedByStatus(event)) {
    return null;
  }
  const raw = (event as { activationTime?: string | null }).activationTime;
  return parseValidDate(raw) ? raw! : null;
}

/**
 * Computes the un-delayed base registration time by subtracting any 3h/12h penalty delay
 * that the backend baked into `event.activationTime`.
 * Unlike lego-webapp's `penaltyHours` (which has a 1337h sentinel at 3 penalties),
 * this only subtracts when `penaltyDelayHours > 0` (1 or 2 penalties).
 */
export function getBaseRegistrationTime(
  earliestRegistrationTime: string | null,
  penaltyDelayHours: number
): string | null {
  const activationDate = parseValidDate(earliestRegistrationTime);
  if (!activationDate) return null;
  if (penaltyDelayHours <= 0) return earliestRegistrationTime;
  return subHours(activationDate, penaltyDelayHours).toISOString();
}

/**
 * The frontend does not evaluate `pools[].permissionGroups` to determine eligibility.
 * Instead, a non-null `event.activationTime` (or an existing registration) is the signal
 * that the user belongs to at least one eligible pool.
 */
export function hasPoolAccess(event: DetailedEvent, hasRegistration: boolean): boolean {
  return hasRegistration || getEarliestRegistrationTime(event) !== null;
}

/**
 * Computes the countdown phase leading up to `activationTime` (matching lego-webapp's
 * `useRegistrationCountdown`: form opens at 10 min, captcha at 90 sec, submit at 0 sec).
 */
export function getCountdownPhase(
  activationTime: string | null,
  hasRegistration: boolean,
  now: Date = new Date()
): CountdownPhase {
  if (hasRegistration) {
    return 'available';
  }
  const activationDate = parseValidDate(activationTime);
  if (!activationDate) {
    return 'unavailable';
  }

  const msRemaining = differenceInMilliseconds(activationDate, now);
  if (msRemaining <= 0) {
    return 'available';
  }
  if (msRemaining <= NINETY_SECONDS_MS) {
    return 'ninety_seconds';
  }
  if (msRemaining <= TEN_MINUTES_MS) {
    return 'ten_minutes';
  }
  return 'unavailable';
}

/**
 * True while the backend Celery worker is still processing a register or unregister request.
 */
export function isPendingRegistrationAction(event: DetailedEvent): boolean {
  const status = getPendingRegistration(event)?.status;
  return status === 'PENDING_REGISTER' || status === 'PENDING_UNREGISTER';
}

/**
 * True when the event heeds penalties and the user has 1 or 2 penalty points,
 * which delays their registration opening by 3h or 12h respectively.
 */
export function isRegistrationDelayedByPenalties(
  event: DetailedEvent,
  totalPenalties: number
): boolean {
  return Boolean(event.heedPenalties && totalPenalties > 0 && totalPenalties <= 2);
}

/**
 * True when the event heeds penalties and the user has 3 or more penalty points.
 * Instead of delaying registration, the backend sends them directly to the waiting list.
 */
export function willBeWaitlistedByPenalties(event: DetailedEvent, totalPenalties: number): boolean {
  return Boolean(event.heedPenalties && totalPenalties >= 3);
}

/**
 * Predicts whether signing up will land on the waiting list due to pool capacity.
 * - For `NORMAL` events: uses backend `event.spotsLeft` (user-scoped across active eligible
 *   pools) when `activeCapacity > 0`. Guards against `INFINITE` / 0-capacity pools where
 *   backend computes `0 - registrationCount <= 0` even though capacity is unlimited.
 * - For `interest_event`: checks `totalCapacity > 0 && registrationCount >= totalCapacity`.
 */
export function willBeWaitlistedByCapacity(event: DetailedEvent): boolean {
  if (event.eventType === 'interest_event') {
    const totalCapacity = (event as RuntimeDetailedEvent).totalCapacity ?? 0;
    const registrationCount = Number(event.registrationCount ?? 0);
    return totalCapacity > 0 && registrationCount >= totalCapacity;
  }

  if (event.eventStatusType !== 'NORMAL') {
    return false;
  }

  const rawSpotsLeft = (event as { spotsLeft?: unknown }).spotsLeft;
  if (rawSpotsLeft === null || rawSpotsLeft === undefined || rawSpotsLeft === '') {
    return false;
  }

  const spotsLeft = Number(rawSpotsLeft);
  if (!Number.isFinite(spotsLeft)) {
    return false;
  }

  // Capacity 0 on a pool means unlimited spots, so only treat <= 0 as full when active capacity > 0.
  return event.activeCapacity > 0 && spotsLeft <= 0;
}

/**
 * Unregistering incurs 1 penalty point only when:
 * 1. The event heeds penalties (`event.heedPenalties`),
 * 2. Current time is past `event.unregistrationDeadline`, AND
 * 3. The user holds a pool spot (`Boolean(registration?.pool)`).
 * Leaving the waiting list never gives a penalty.
 */
export function willUnregistrationGivePenalty(
  event: DetailedEvent,
  registration?: EventRegistration,
  now: Date = new Date()
): boolean {
  if (!event.heedPenalties || !registration?.pool) {
    return false;
  }
  const deadline = parseValidDate(event.unregistrationDeadline);
  return deadline ? isAfter(now, deadline) : false;
}

/**
 * Computes the complete registration eligibility state for an event and user
 * directly from the standard `GET /api/v1/events/{id}/` and `GET /api/v1/users/me/` DTOs.
 */
export function calculateRegistrationEligibility({
  event,
  user,
  registration,
  now = new Date(),
}: RegistrationEligibilityInput): RegistrationEligibility {
  const totalPenalties = getTotalPenalties(user);

  if (!event || !user?.id) {
    return {
      canRegister: false,
      canRegisterLater: false,
      canUnregister: false,
      registrationDisallowed: true,
      reason: !user?.id ? 'not_authenticated' : 'event_not_ready',
      earliestRegistrationTime: null,
      baseRegistrationTime: null,
      isRegistrationDelayed: false,
      penaltyDelayHours: 0,
      totalPenalties,
      willBeWaitlistedByPenalties: false,
      willBeWaitlistedByCapacity: false,
      willBeWaitlisted: false,
      willUnregistrationGivePenalty: false,
      isRegistrationClosed: false,
      isUnregistrationClosed: false,
      isPending: false,
      hasUnansweredSurveys: false,
      hasMissingPhotoConsent: false,
      requiresCaptcha: false,
      countdownPhase: 'unavailable',
    };
  }

  const resolvedRegistration = registration ?? findUserActiveRegistration(event, user.id);
  const hasRegistration = Boolean(resolvedRegistration);

  const statusSupportsRegistration = isRegistrationSupportedByStatus(event);
  const regClosed = isRegistrationClosed(event, now);
  const unregClosed = isUnregistrationClosed(event, now);
  const actionUnavailable = isRegistrationActionUnavailable(event, hasRegistration, now);
  const hasUnansweredSurveys = hasBlockingUnansweredSurveys(event);
  const earliestRegistrationTime = getEarliestRegistrationTime(event);
  const poolAccess = hasPoolAccess(event, hasRegistration);
  const hasMissingPhotoConsent = !hasAnsweredPhotoConsents(event);
  const isPending = isPendingRegistrationAction(event);

  const penaltyDelayHours = getPenaltyDelayHours(totalPenalties, Boolean(event.heedPenalties));
  const isRegistrationDelayed = isRegistrationDelayedByPenalties(event, totalPenalties);
  const baseRegistrationTime = getBaseRegistrationTime(earliestRegistrationTime, penaltyDelayHours);

  const waitlistedByPenalties = willBeWaitlistedByPenalties(event, totalPenalties);
  const waitlistedByCapacity = willBeWaitlistedByCapacity(event);
  const willBeWaitlisted = waitlistedByPenalties || waitlistedByCapacity;
  const unregistrationGivesPenalty = willUnregistrationGivePenalty(
    event,
    resolvedRegistration,
    now
  );

  const countdownPhase = actionUnavailable
    ? 'unavailable'
    : getCountdownPhase(earliestRegistrationTime, hasRegistration, now);

  const activationDate = parseValidDate(earliestRegistrationTime);
  const isActivationReached = activationDate ? !isBefore(now, activationDate) : false;

  // Hard blockers that prevent registering even once activationTime passes.
  const registrationDisallowed =
    !statusSupportsRegistration ||
    regClosed ||
    hasUnansweredSurveys ||
    !poolAccess ||
    hasMissingPhotoConsent;

  const canRegisterLater = !hasRegistration && !registrationDisallowed && Boolean(activationDate);
  const canRegister = canRegisterLater && isActivationReached && !isPending;
  const canUnregister = hasRegistration && !unregClosed && !hasUnansweredSurveys && !isPending;

  // Determine the highest-priority reason explaining the user's current state.
  let reason: RegistrationEligibilityReason = 'none';
  if (event.eventStatusType === 'OPEN') {
    reason = 'no_registration';
  } else if (event.eventStatusType === 'TBA' || !statusSupportsRegistration) {
    reason = 'event_not_ready';
  } else if (hasUnansweredSurveys) {
    reason = 'unanswered_surveys';
  } else if (regClosed && !hasRegistration) {
    reason = 'event_closed';
  } else if (!poolAccess) {
    reason = 'no_eligible_pool';
  } else if (hasMissingPhotoConsent) {
    reason = 'no_photo_consents';
  } else if (isPending) {
    reason = 'pending';
  } else if (!hasRegistration && !isActivationReached) {
    reason = isRegistrationDelayed ? 'penalty_induced_delayed_registration' : 'not_open_yet';
  } else if (!hasRegistration && waitlistedByPenalties) {
    reason = 'too_many_penalties';
  }

  return {
    canRegister,
    canRegisterLater,
    canUnregister,
    registrationDisallowed,
    reason,
    earliestRegistrationTime,
    baseRegistrationTime,
    isRegistrationDelayed,
    penaltyDelayHours,
    totalPenalties,
    willBeWaitlistedByPenalties: waitlistedByPenalties,
    willBeWaitlistedByCapacity: waitlistedByCapacity,
    willBeWaitlisted,
    willUnregistrationGivePenalty: unregistrationGivesPenalty,
    isRegistrationClosed: regClosed,
    isUnregistrationClosed: unregClosed,
    isPending,
    hasUnansweredSurveys,
    hasMissingPhotoConsent,
    requiresCaptcha: event.useCaptcha ?? true,
    countdownPhase,
  };
}
