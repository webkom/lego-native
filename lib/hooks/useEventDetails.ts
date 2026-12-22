import { getWaitingListPosition } from '@/lib/getWaitingListPosition';
import { useEvent } from '@/lib/hooks/useEvent';
import { isAfter } from 'date-fns';
import { useRouter } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Alert } from 'react-native';
import { useTimer } from 'react-timer-hook';
import { useEventAttendance } from './useEventAttendance';
import { useUnansweredEventSurveys } from './useEventSurveys';
import { useRegistrationEligibility } from './useRegistrationEligibility';

/**
 * A wrapper hook that combines event details, attendance, and registration eligibility into a single hook
 * for easier consumption in components. It also computes some derived states.
 * @param eventId The id of the event to fetch details for.
 * @returns An object containing event details, attendance status, registration eligibility, and handlers for sign up and sign off.
 */
export const useEventDetails = (eventId: string) => {
  const router = useRouter();
  const feedbackRef = useRef<string | null>(null);
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
  const [timerExpiredForTime, setTimerExpiredForTime] = useState<string | null>(null);

  const {
    data: event,
    isLoading: isEventLoading,
    isRefetching: isRefetchingEvent,
    isError: isEventError,
    refetch: refetchEvent,
  } = useEvent(eventId);

  const { data: eligibilityData, isLoading: isEligibilityLoading } =
    useRegistrationEligibility(eventId);

  const earliestRegistrationTimeStr = eligibilityData?.earliestRegistrationTime ?? null;

  const handleRegistrationOpen = useCallback(() => {
    if (earliestRegistrationTimeStr) {
      setTimerExpiredForTime(earliestRegistrationTimeStr);
    }
  }, [earliestRegistrationTimeStr]);

  const registrationTimer = useTimer({
    expiryTimestamp: new Date(earliestRegistrationTimeStr ?? new Date()),
    onExpire: handleRegistrationOpen,
    autoStart: false,
  });

  const { restart } = registrationTimer;

  // Restart timer when eligibility data loads with a future registration time
  useEffect(() => {
    if (!earliestRegistrationTimeStr) return;

    const expiry = new Date(earliestRegistrationTimeStr);
    if (isAfter(new Date(), expiry)) {
      return;
    }

    restart(expiry, true);
  }, [earliestRegistrationTimeStr, restart]);

  const { unansweredSurveys, refetch: refetchSurveys } = useUnansweredEventSurveys(eventId);

  const {
    signUp,
    signOffAsync,
    isLoading: isAttendanceLoading,
    isError: isAttendanceError,
    isUserSignedUp,
    totalCapacity,
    attendees,
    totalCurrentPenalties,
    userRegistration,
  } = useEventAttendance({ id: eventId });

  const earliestRegistrationTime = useMemo(() => {
    return earliestRegistrationTimeStr ? new Date(earliestRegistrationTimeStr) : null;
  }, [earliestRegistrationTimeStr]);

  const canRegister = useMemo(() => {
    if (!eligibilityData || eligibilityData.registrationDisallowed || eligibilityData.isPending) {
      return false;
    }
    return (
      eligibilityData.canRegister ||
      (eligibilityData.canRegisterLater &&
        earliestRegistrationTimeStr !== null &&
        timerExpiredForTime === earliestRegistrationTimeStr)
    );
  }, [eligibilityData, earliestRegistrationTimeStr, timerExpiredForTime]);

  const waitingListPositions = useMemo(
    () => getWaitingListPosition(userRegistration, event),
    [userRegistration, event]
  );

  const bestWaitingListPosition = useMemo(() => {
    if (!waitingListPositions) return undefined;

    if (typeof waitingListPositions === 'number') return waitingListPositions;

    if (Array.isArray(waitingListPositions)) {
      const positions = waitingListPositions.map((pos) => pos.position);
      return Math.min(...positions);
    }

    return undefined;
  }, [waitingListPositions]);

  const requiresCaptcha = eligibilityData?.requiresCaptcha ?? true;

  const isAttendanceActionLoading =
    signUp.status === 'pending' ||
    isAttendanceLoading ||
    Boolean(eligibilityData?.isPending) ||
    (!isUserSignedUp && requiresCaptcha && !turnstileToken);

  const isLoading = (isEventLoading || isAttendanceLoading) && !event;
  const isError = !eventId || isEventError || isAttendanceError;

  const unregistrationDeadline = event?.unregistrationDeadline;
  const isPastUnregistrationDeadline = useMemo(() => {
    if (!unregistrationDeadline) return null;
    return isAfter(new Date(), new Date(unregistrationDeadline));
  }, [unregistrationDeadline]);

  const isPastRegistrationDeadline = eligibilityData?.isRegistrationClosed ?? null;

  const canSignUpLater = eligibilityData?.canRegisterLater ?? false;
  const canSignOff = eligibilityData?.canUnregister ?? false;

  const isSignedUpOrWaitlisted = Boolean(isUserSignedUp || waitingListPositions !== undefined);
  const requiresFeedback = Boolean(event?.feedbackRequired && canSignUpLater && !isUserSignedUp);
  const shouldShowTurnstile = Boolean(
    requiresCaptcha &&
      !isSignedUpOrWaitlisted &&
      (canRegister || (canSignUpLater && eligibilityData?.countdownPhase === 'ninety_seconds'))
  );
  const isAttendanceButtonLoading = isAttendanceActionLoading || isRefetchingEvent;

  // Actions
  const setFeedback = useCallback((value: string) => {
    feedbackRef.current = value;
  }, []);

  const handleBack = useCallback(() => {
    router.back();
  }, [router]);

  const handleNavigateToUnregister = useCallback(() => {
    router.push(`/authed/(stacks)/event/${eventId}/unregister`);
  }, [router, eventId]);

  const handleSignUp = useCallback(
    async (feedback?: string) => {
      const resolvedFeedback = feedback ?? feedbackRef.current ?? undefined;

      if (
        (resolvedFeedback === undefined || resolvedFeedback.trim() === '') &&
        event?.feedbackRequired
      ) {
        Alert.alert('Tilbakemelding påkrevd', 'Tilbakemelding er påkrevd for dette arrangementet.');
        throw new Error('Feedback is required for this event.');
      }

      if (requiresCaptcha && !turnstileToken) {
        Alert.alert('Verifikasjon ikke fullført', 'Vennligst prøv igjen senere.');
        return;
      }

      try {
        await signUp.mutateAsync({
          params: { path: { eventPk: eventId } },
          body: {
            feedback: resolvedFeedback ?? '',
            captchaResponse: turnstileToken ?? '',
            id: Number(eventId),
          },
        });
      } catch (error) {
        console.error('Error during sign up:', error);
        Alert.alert('Påmelding mislyktes', 'Vennligst prøv igjen senere.');
      }
    },
    [signUp, requiresCaptcha, turnstileToken, eventId, event?.feedbackRequired]
  );

  const handleSignOff = useCallback(async () => {
    try {
      await signOffAsync();
    } catch (error) {
      console.error('Error during sign off:', error);
      throw error;
    }
  }, [signOffAsync]);

  return {
    event,
    eventId,
    isLoading,
    isRefetchingEvent,
    isError,
    refetchEvent,
    // Attendance & Registration
    canRegister,
    canSignUpLater,
    canSignOff,
    requiresFeedback,
    requiresCaptcha,
    shouldShowTurnstile,
    registrationTimer,
    registrationDisallowed: eligibilityData?.registrationDisallowed,
    willBeWaitlisted: eligibilityData?.willBeWaitlisted,
    willBeWaitlistedByPenalties: eligibilityData?.willBeWaitlistedByPenalties,
    willBeWaitlistedByCapacity: eligibilityData?.willBeWaitlistedByCapacity,
    willUnregistrationGivePenalty: eligibilityData?.willUnregistrationGivePenalty ?? false,
    isRegistrationDelayed: eligibilityData?.isRegistrationDelayed,
    penaltyDelayHours: eligibilityData?.penaltyDelayHours ?? 0,
    hasUnansweredSurveys: eligibilityData?.hasUnansweredSurveys ?? false,
    hasMissingPhotoConsent: eligibilityData?.hasMissingPhotoConsent ?? false,
    countdownPhase: eligibilityData?.countdownPhase ?? 'unavailable',
    earliestRegistrationTime,
    isEligibilityLoading,
    eligibilityReason: eligibilityData?.reason,
    isUserSignedUp,
    isSignedUpOrWaitlisted,
    isAttendanceActionLoading,
    isAttendanceButtonLoading,
    attendeesCount: attendees.length,
    totalCapacity,
    totalCurrentPenalties,
    unansweredSurveys,
    refetchSurveys,
    // Turnstile
    turnstileToken,
    setTurnstileToken,
    // Feedback & Handlers
    setFeedback,
    handleBack,
    handleNavigateToUnregister,
    handleSignUp,
    handleSignOff,
    waitingListPositions,
    isPastUnregistrationDeadline,
    isPastRegistrationDeadline,
    bestWaitingListPosition,
  };
};
