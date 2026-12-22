import { UnansweredSurveysCard } from '@/components/events/unanswered-surveys-card';
import Icon from '@/components/icon';
import env from '@/env';
import {
  getEventSemester,
  type RegistrationEligibilityReason,
} from '@/lib/registrationEligibility';
import { format, isAfter, isBefore } from 'date-fns';
import { nb } from 'date-fns/locale';
import { Link } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { Alert, Button, Typography } from 'heroui-native';
import { Linking, TouchableOpacity, View } from 'react-native';
import { DetailedEvent } from '../types';

interface EventNoticesProps {
  event?: DetailedEvent;
  totalCurrentPenalties?: number;
  canSignUp?: boolean;
  canSignUpLater?: boolean;
  isUserSignedUp?: boolean;
  unansweredSurveys?: number[];
  hasUnansweredSurveys?: boolean;
  hasMissingPhotoConsent?: boolean;
  eligibilityReason?: RegistrationEligibilityReason;
  isRegistrationDelayed?: boolean;
  penaltyDelayHours?: number;
  willBeWaitlistedByPenalties?: boolean;
  willBeWaitlistedByCapacity?: boolean;
  onSurveyClosed?: () => void;
  onPhotoConsentClosed?: () => void;
  className?: string;
  registrationClosed?: boolean | null;
  penaltyRegistrationDate?: Date | null;
}

export function EventNotices({
  event,
  registrationClosed = false,
  totalCurrentPenalties = 0,
  canSignUp = false,
  canSignUpLater = false,
  isUserSignedUp = false,
  unansweredSurveys = [],
  hasUnansweredSurveys,
  hasMissingPhotoConsent = false,
  eligibilityReason,
  isRegistrationDelayed = false,
  penaltyDelayHours = 0,
  willBeWaitlistedByPenalties = false,
  willBeWaitlistedByCapacity = false,
  onSurveyClosed,
  onPhotoConsentClosed,
  penaltyRegistrationDate,
  className,
}: EventNoticesProps) {
  const showSurveyWarning = Boolean(
    unansweredSurveys.length > 0 && (hasUnansweredSurveys ?? !isUserSignedUp)
  );

  const showNoRegistrationNotice = eligibilityReason === 'no_registration';
  const showEventNotReadyNotice = eligibilityReason === 'event_not_ready';
  const showRegistrationClosedNotice = Boolean(
    registrationClosed && !isUserSignedUp && !showNoRegistrationNotice && !showEventNotReadyNotice
  );
  const showNoPoolAccessNotice = Boolean(
    !isUserSignedUp &&
      !showSurveyWarning &&
      !showRegistrationClosedNotice &&
      !showNoRegistrationNotice &&
      !showEventNotReadyNotice &&
      (eligibilityReason === 'no_eligible_pool' ||
        (!eligibilityReason && !canSignUp && !canSignUpLater))
  );
  const showPhotoConsentWarning = Boolean(
    hasMissingPhotoConsent &&
      !showNoPoolAccessNotice &&
      !showRegistrationClosedNotice &&
      !showNoRegistrationNotice &&
      !showEventNotReadyNotice &&
      !showSurveyWarning
  );

  const showPenaltyWarning = Boolean(
    event?.heedPenalties &&
      totalCurrentPenalties > 0 &&
      !isUserSignedUp &&
      !showRegistrationClosedNotice &&
      !showNoPoolAccessNotice &&
      !showNoRegistrationNotice &&
      !showEventNotReadyNotice &&
      (isRegistrationDelayed || willBeWaitlistedByPenalties)
  );

  const unregistrationDeadline = event?.unregistrationDeadline
    ? new Date(event.unregistrationDeadline)
    : null;
  const isPastUnregisterDeadline =
    unregistrationDeadline && !isNaN(unregistrationDeadline.getTime())
      ? isAfter(new Date(), unregistrationDeadline)
      : false;
  const showUnregistrationDeadlineNotice = Boolean(
    (canSignUp || isUserSignedUp) && unregistrationDeadline && event?.heedPenalties
  );

  const activationTime =
    penaltyRegistrationDate ?? (event?.activationTime ? new Date(event.activationTime) : null);
  const isFutureActivation = Boolean(
    activationTime &&
      !isNaN(activationTime.getTime()) &&
      isAfter(activationTime, new Date()) &&
      !isUserSignedUp &&
      !showRegistrationClosedNotice &&
      !showNoPoolAccessNotice &&
      !showNoRegistrationNotice &&
      !showEventNotReadyNotice
  );

  const waitingCount =
    typeof event?.waitingRegistrationCount === 'number'
      ? event.waitingRegistrationCount
      : parseInt(event?.waitingRegistrationCount ?? '0', 10) || 0;
  const showWaitlistNotice = Boolean(
    waitingCount > 0 || (willBeWaitlistedByCapacity && !isUserSignedUp && canSignUp)
  );

  if (
    !showSurveyWarning &&
    !showNoRegistrationNotice &&
    !showEventNotReadyNotice &&
    !showRegistrationClosedNotice &&
    !showNoPoolAccessNotice &&
    !showPhotoConsentWarning &&
    !showPenaltyWarning &&
    !showUnregistrationDeadlineNotice &&
    !isFutureActivation &&
    !showWaitlistNotice
  ) {
    return null;
  }

  const eventSemester = getEventSemester(event?.startTime);

  const handleOpenPhotoConsent = async () => {
    const url = `${env.EXPO_PUBLIC_FRONTEND_URL}/users/me/`;
    try {
      await WebBrowser.openBrowserAsync(url, {
        presentationStyle: WebBrowser.WebBrowserPresentationStyle.PAGE_SHEET,
      });
      onPhotoConsentClosed?.();
    } catch {
      await Linking.openURL(url);
    }
  };

  return (
    <View className={`gap-2.5 ${className ?? ''}`}>
      {/* Unanswered Surveys Warning */}
      {showSurveyWarning && (
        <UnansweredSurveysCard
          unansweredSurveys={unansweredSurveys}
          isRegistered={isUserSignedUp}
          onSurveyClosed={onSurveyClosed}
        />
      )}

      {/* Open Event (No Registration Required) */}
      {showNoRegistrationNotice && (
        <Alert status="accent">
          <Alert.Indicator />
          <Alert.Content>
            <Alert.Title>Åpent arrangement</Alert.Title>
            <Alert.Description>Dette arrangementet krever ingen påmelding.</Alert.Description>
          </Alert.Content>
        </Alert>
      )}

      {/* TBA Event */}
      {showEventNotReadyNotice && (
        <Alert status="accent">
          <Alert.Indicator />
          <Alert.Content>
            <Alert.Title>Påmelding ikke bestemt</Alert.Title>
            <Alert.Description>
              Påmelding til dette arrangementet er ikke bestemt enda.
            </Alert.Description>
          </Alert.Content>
        </Alert>
      )}

      {/* Registration Closed Warning */}
      {showRegistrationClosedNotice && (
        <Alert status="accent">
          <Alert.Indicator />
          <Alert.Content>
            <Alert.Title>Påmelding er stengt.</Alert.Title>
            <Alert.Description>Du kan ikke melde deg på dette arrangementet.</Alert.Description>
          </Alert.Content>
        </Alert>
      )}

      {/* No Eligible Pool */}
      {showNoPoolAccessNotice && (
        <Alert status="danger" className="bg-danger-soft">
          <Alert.Indicator />
          <Alert.Content>
            <Alert.Title>Beklager! Du kan ikke melde deg på</Alert.Title>
            <Alert.Description className="text-danger">
              Du kan dessverre ikke melde deg på dette arrangementet.
            </Alert.Description>
          </Alert.Content>
        </Alert>
      )}

      {/* Missing Photo Consent */}
      {showPhotoConsentWarning && (
        <Alert status="danger" className="bg-danger-soft">
          <Alert.Indicator />
          <Alert.Content>
            <Alert.Title>Bildesamtykke mangler</Alert.Title>
            <Alert.Description className="text-danger">
              Du må ta stilling til bildesamtykke
              {eventSemester ? ` for semesteret ${eventSemester.label}` : ''} for å melde deg på
              dette arrangementet.
            </Alert.Description>
            <View className="mt-3">
              <Button
                variant="secondary"
                className="justify-between"
                onPress={handleOpenPhotoConsent}>
                <Typography className="text-foreground">Gå til min profil</Typography>
                <Icon name="ExternalLink" size={14} className="text-foreground" />
              </Button>
            </View>
          </Alert.Content>
        </Alert>
      )}

      {/* Penalty Warning (1-2 penalties delay opening; 3+ forces waiting list) */}
      {showPenaltyWarning && (
        <Link
          className="w-full"
          href="https://abakus.no/pages/arrangementer/26-arrangementsregler"
          asChild>
          <TouchableOpacity activeOpacity={0.8}>
            <Alert status="danger" className="bg-danger-soft">
              <Alert.Indicator />
              <Alert.Content>
                <Alert.Title>
                  Du har {totalCurrentPenalties} prikk{totalCurrentPenalties !== 1 ? 'er' : ''}
                </Alert.Title>
                <Alert.Description className="text-danger">
                  {willBeWaitlistedByPenalties
                    ? 'Du blir lagt rett på venteliste hvis du melder deg på.'
                    : penaltyRegistrationDate && isBefore(new Date(), penaltyRegistrationDate)
                      ? `Påmeldingen din er forskjøvet med ${penaltyDelayHours} timer til ${format(
                          penaltyRegistrationDate,
                          "EEEE d. MMMM 'kl.' HH:mm",
                          { locale: nb }
                        )}.`
                      : `Påmeldingen din ble forskjøvet med ${penaltyDelayHours} timer.`}
                </Alert.Description>
              </Alert.Content>
              <Icon name="Link" size={16} className="text-danger" />
            </Alert>
          </TouchableOpacity>
        </Link>
      )}

      {/* Registration Opens Countdown / Alert */}
      {isFutureActivation && activationTime && (
        <Alert status="accent">
          <Alert.Indicator />
          <Alert.Content>
            <Alert.Title>Påmelding åpner snart</Alert.Title>
            <Alert.Description>
              Åpner {format(activationTime, "EEEE d. MMMM 'kl.' HH:mm", { locale: nb })}
            </Alert.Description>
          </Alert.Content>
        </Alert>
      )}

      {/* Unregistration Deadline Notice */}
      {showUnregistrationDeadlineNotice && unregistrationDeadline && (
        <Alert status="danger" className="bg-danger-soft">
          <Alert.Indicator />
          <Alert.Content>
            <Alert.Title>
              {isPastUnregisterDeadline ? 'Avmeldingsfrist utløpt' : 'Avmeldingsfrist'}
            </Alert.Title>
            <Alert.Description className="text-danger">
              {isPastUnregisterDeadline
                ? `Fristen var ${format(unregistrationDeadline, "d. MMM 'kl.' HH:mm", {
                    locale: nb,
                  })}. Avmelding gir prikk.`
                : `${format(unregistrationDeadline, "EEEE d. MMMM 'kl.' HH:mm", { locale: nb })}`}
            </Alert.Description>
          </Alert.Content>
        </Alert>
      )}

      {/* Waitlist Notice */}
      {showWaitlistNotice && (
        <Alert status="warning">
          <Alert.Indicator />
          <Alert.Content>
            <Alert.Title>Venteliste</Alert.Title>
            <Alert.Description>
              {waitingCount > 0
                ? waitingCount === 1
                  ? '1 person står i kø for ledig plass.'
                  : `${waitingCount} personer står i kø for ledig plass.`
                : 'Det er ingen ledige plasser igjen i din påmeldingsgruppe.'}
              {!isUserSignedUp &&
                canSignUp &&
                !willBeWaitlistedByPenalties &&
                ' Du havner på venteliste hvis du melder deg på.'}
            </Alert.Description>
          </Alert.Content>
        </Alert>
      )}
    </View>
  );
}

export default EventNotices;
