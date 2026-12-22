import { useEffect, useMemo, useState } from 'react';

import { useEvent } from '@/lib/hooks/useEvent';
import { useUser } from '@/lib/hooks/useUser';
import {
  calculateRegistrationEligibility,
  findUserActiveRegistration,
  getEarliestRegistrationTime,
  getRegistrationCloseTime,
  getUnregistrationCloseTime,
} from '@/lib/registrationEligibility';

const MAX_TIMER_DELAY_MS = 24 * 60 * 60 * 1000;
const NINETY_SECONDS_MS = 90 * 1000;
const TEN_MINUTES_MS = 10 * 60 * 1000;

/**
 * Computes client-side registration eligibility for an event directly from the
 * cached `GET /api/v1/events/{id}/` and `GET /api/v1/users/me/` DTOs.
 *
 * Automatically re-evaluates at the next relevant time boundary (10m before
 * opening, 90s before opening for captcha pre-solve, registration opening, and
 * registration/unregistration close deadlines).
 */
export const useRegistrationEligibility = (eventId: string) => {
  const { data: event, isLoading } = useEvent(eventId);
  const user = useUser();
  const [tick, setTick] = useState(0);

  // Schedule a single timer for the next upcoming eligibility boundary within 24h
  // so `canRegister`, `countdownPhase`, and deadline flags flip on time without polling.
  useEffect(() => {
    if (!event) return;

    const nowMs = Date.now();
    const candidateTimes: number[] = [];

    const activationIso = getEarliestRegistrationTime(event);
    if (activationIso) {
      const activationMs = new Date(activationIso).getTime();
      candidateTimes.push(
        activationMs - TEN_MINUTES_MS,
        activationMs - NINETY_SECONDS_MS,
        activationMs
      );
    }

    const regClose = getRegistrationCloseTime(event);
    if (regClose) candidateTimes.push(regClose.getTime());

    const unregClose = getUnregistrationCloseTime(event);
    if (unregClose) candidateTimes.push(unregClose.getTime());

    const nextBoundaryMs = candidateTimes.filter((t) => t > nowMs).sort((a, b) => a - b)[0];

    if (nextBoundaryMs === undefined) return;

    const delayMs = nextBoundaryMs - nowMs;
    if (delayMs > MAX_TIMER_DELAY_MS) return;

    const timer = setTimeout(() => {
      setTick((prev) => prev + 1);
    }, delayMs + 50);

    return () => clearTimeout(timer);
  }, [event, tick]);

  const data = useMemo(() => {
    if (!event) return undefined;
    // `tick` intentionally triggers fresh `new Date()` evaluation at boundary transitions.
    void tick;
    const registration = findUserActiveRegistration(event, user?.id);
    return calculateRegistrationEligibility({
      event,
      user,
      registration,
    });
  }, [event, user, tick]);

  return {
    data,
    isLoading,
  };
};
