import { format, isFuture, isPast } from 'date-fns';
import { nb } from 'date-fns/locale';
import { Image as ExpoImage } from 'expo-image';
import { LinearGradient as ExpoLinearGradient } from 'expo-linear-gradient';
import { Link } from 'expo-router';
import { Card, Chip, cn, Typography } from 'heroui-native';
import { memo } from 'react';
import { TouchableOpacity, View } from 'react-native';
import { withUniwind } from 'uniwind';
import { EventTypeConfig } from '../lib/types/eventColors';
import { EventDigestItem } from './screens/event/types';
import { rotateGradient } from './screens/home/banner/banner-themes';
import Icon from './icon';

const LinearGradient = withUniwind(ExpoLinearGradient);
const Image = withUniwind(ExpoImage);

type EventItemProps = EventDigestItem & {
  variant?: 'small' | 'large';
};

type EventBadgesProps = Pick<
  EventItemProps,
  'registrationCount' | 'totalCapacity' | 'eventStatusType' | 'activationTime' | 'isAdmitted'
> & { isPastTense?: boolean };
const EventBadges = ({
  registrationCount,
  totalCapacity,
  eventStatusType,
  activationTime,
  isAdmitted,
  isPastTense = false,
}: EventBadgesProps) => {
  const getRegistrationStatus = () => {
    if (eventStatusType === 'INFINITE' || eventStatusType === 'OPEN') {
      return 'Åpent for alle';
    }

    if (isAdmitted) {
      return 'Påmeldt';
    }

    if (eventStatusType === 'TBA') {
      return `Påmelding ${isPastTense ? 'ble' : 'er'} ikke bestemt`;
    }

    if (activationTime) {
      return `Påmelding åpne${isPastTense ? 't' : 'r'} ${format(activationTime, 'd. LLL HH:mm', {
        locale: nb,
      })}`;
    }

    return 'Du kan ikke melde deg på';
  };

  return (
    <View className="flex flex-row gap-1">
      {(registrationCount !== undefined && Number(totalCapacity)) || Number(totalCapacity) ? (
        <Chip size="md" variant="secondary">
          <View className="flex flex-row items-center gap-2">
            <Typography>
              <Icon name="Users" size={20} className="text-accent-soft-foreground" />
            </Typography>
            <Chip.Label>
              {registrationCount !== undefined
                ? `${registrationCount}/${totalCapacity}`
                : `${totalCapacity} plasser`}
            </Chip.Label>
          </View>
        </Chip>
      ) : undefined}

      <Chip variant="secondary">
        <Chip.Label>{getRegistrationStatus()}</Chip.Label>
      </Chip>
    </View>
  );
};

const EventItem = memo(function EventItem({
  id,
  eventType,
  startTime,
  title,
  totalCapacity,
  registrationCount,
  location,
  cover,
  eventStatusType,
  activationTime,
  isAdmitted,
  variant = 'small',
}: EventItemProps) {
  const eventColor = EventTypeConfig[eventType]?.color ?? '#94a3b8';
  const formattedStartTime = format(new Date(startTime), 'd. LLL HH:mm', {
    locale: nb,
  });

  return (
    <Link href={`/authed/(stacks)/event/${id}`} asChild>
      <TouchableOpacity className="w-full" activeOpacity={0.7}>
        <Card
          className={cn(
            'flex-row gap-3 overflow-hidden rounded-2xl py-0',
            variant === 'large' ? 'flex-col' : undefined
          )}>
          {variant === 'large' && (
            <Image
              className="h-30 mt-4 w-full rounded-lg bg-white object-cover"
              source={cover}
              alt="Arrangementsbilde"
            />
          )}

          {variant !== 'large' && (
            <LinearGradient
              className={cn('-left-2/5 absolute top-0 h-full w-3/4 opacity-50')}
              colors={[eventColor, `${eventColor}00`]}
              dither
              {...rotateGradient(20)}
            />
          )}

          <Card.Body className="relative flex-1 flex-row gap-3 py-2">
            {variant !== 'large' && (
              <View
                className="h-full w-2 shrink-0 rounded-full"
                style={{
                  backgroundColor: eventColor,
                }}
              />
            )}
            <View className="flex flex-1 flex-col">
              <Card.Title numberOfLines={1}>{title}</Card.Title>
              <View className="flex flex-row items-center justify-between gap-2">
                <View className="flex flex-col gap-1">
                  <View className="flex flex-row items-center gap-3">
                    <View className="text-default-soft flex flex-row items-baseline gap-1.5">
                      <Icon name="Calendar" className="text-card-foreground/50" size={14} />
                      <Typography className="text-card-foreground/50">
                        {formattedStartTime}
                      </Typography>
                    </View>
                    <View className="flex flex-row items-baseline gap-1.5">
                      <Icon name="MapPin" className="text-card-foreground/50" size={14} />
                      <Typography className="text-card-foreground/50">{location}</Typography>
                    </View>
                  </View>
                  {variant === 'large' && (
                    <EventBadges
                      activationTime={activationTime}
                      eventStatusType={eventStatusType}
                      registrationCount={registrationCount}
                      isAdmitted={isAdmitted}
                      totalCapacity={totalCapacity}
                    />
                  )}
                </View>
                {variant !== 'large' &&
                  registrationCount !== undefined &&
                  Number(totalCapacity) > 0 && (
                    <Chip size="sm" variant="soft">
                      <Chip.Label>
                        {registrationCount}/{totalCapacity}
                      </Chip.Label>
                    </Chip>
                  )}
              </View>

              {variant === 'large' && (
                <View
                  className="mb-1 mt-2 h-2 w-full rounded-full"
                  style={{
                    backgroundColor: eventColor,
                  }}
                />
              )}
            </View>
          </Card.Body>
        </Card>
      </TouchableOpacity>
    </Link>
  );
});

export default EventItem;
