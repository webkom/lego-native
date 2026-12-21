import Icon from '@/components/icon';
import { EventDigestItem } from '@/components/screens/event/types';
import { rotateGradient } from '@/components/screens/home/banner/banner-themes';
import { EventTypeConfig } from '@/lib/types/eventColors';
import { format, isPast } from 'date-fns';
import { nb } from 'date-fns/locale';
import { Image as ExpoImage } from 'expo-image';
import { LinearGradient as ExpoLinearGradient } from 'expo-linear-gradient';
import { Link } from 'expo-router';
import { Card, Chip, cn, Typography } from 'heroui-native';
import { memo } from 'react';
import { TouchableOpacity, View } from 'react-native';
import { withUniwind } from 'uniwind';
import EventBadges from './event-badges';

const LinearGradient = withUniwind(ExpoLinearGradient);
const Image = withUniwind(ExpoImage);

export type EventItemProps = EventDigestItem & {
  variant?: 'small' | 'large';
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
  userReg,
  variant = 'small',
}: EventItemProps) {
  const eventConfig = EventTypeConfig[eventType];
  const eventColor = eventConfig?.color ?? '#94a3b8';
  const eventTypeLabel = eventConfig?.displayName;
  const startDate = new Date(startTime);
  const formattedStartTime = format(startDate, 'd. LLL HH:mm', {
    locale: nb,
  });

  if (variant === 'large') {
    return (
      <Link href={`/authed/(stacks)/event/${id}`} asChild>
        <TouchableOpacity className="w-full" activeOpacity={0.75}>
          <Card className="border-border/60 overflow-hidden rounded-2xl border p-0">
            <View className="w-full">
              <Image
                className="h-30 w-full bg-white"
                source={cover}
                contentFit="cover"
                transition={200}
                alt="Arrangementsbilde"
              />
              <View
                className="h-[3px] w-full"
                style={{
                  backgroundColor: eventColor,
                }}
              />
            </View>

            <Card.Body className="flex flex-col gap-2.5 p-3.5">
              <View className="flex flex-col gap-1">
                {/* {eventTypeLabel && (
                  <View className="flex flex-row items-center gap-1.5">
                    <View
                      className="h-2 w-2 rounded-full"
                      style={{
                        backgroundColor: eventColor,
                      }}
                    />
                    <Typography className="text-card-foreground/60 text-xs font-medium">
                      {eventTypeLabel}
                    </Typography>
                  </View>
                )} */}

                <Card.Title className="text-base font-semibold leading-snug" numberOfLines={2}>
                  {title}
                </Card.Title>
              </View>

              <View className="flex flex-row items-center gap-3.5">
                <View className="flex flex-row items-center gap-1.5">
                  <Icon name="Calendar" className="text-card-foreground/55" size={13} />
                  <Typography className="text-card-foreground/65 text-xs">
                    {formattedStartTime}
                  </Typography>
                </View>

                {location ? (
                  <View className="flex flex-1 flex-row items-center gap-1.5">
                    <Icon name="MapPin" className="text-card-foreground/55 shrink-0" size={13} />
                    <Typography
                      className="text-card-foreground/65 flex-1 text-xs"
                      numberOfLines={1}>
                      {location}
                    </Typography>
                  </View>
                ) : null}
                <EventBadges
                  activationTime={activationTime}
                  eventStatusType={eventStatusType}
                  registrationCount={registrationCount}
                  isAdmitted={isAdmitted}
                  userReg={userReg}
                  totalCapacity={totalCapacity}
                  isPastEvent={isPast(startDate)}
                />
              </View>
            </Card.Body>
          </Card>
        </TouchableOpacity>
      </Link>
    );
  }

  return (
    <Link href={`/authed/(stacks)/event/${id}`} asChild>
      <TouchableOpacity className="w-full" activeOpacity={0.7}>
        <Card className="flex-row gap-3 overflow-hidden rounded-2xl py-0">
          <LinearGradient
            className={cn('-left-2/5 absolute top-0 h-full w-3/4 opacity-50')}
            colors={[eventColor, `${eventColor}00`]}
            dither
            {...rotateGradient(20)}
          />

          <Card.Body className="relative flex-1 flex-row gap-3 py-2">
            <View
              className="h-full w-2 shrink-0 rounded-full"
              style={{
                backgroundColor: eventColor,
              }}
            />
            <View className="flex flex-1 flex-col">
              <Card.Title numberOfLines={1}>{title}</Card.Title>
              <View className="flex flex-row items-center justify-between gap-2">
                <View className="flex flex-1 flex-row items-center gap-3">
                  <View className="flex flex-row items-center gap-1.5">
                    <Icon name="Calendar" className="text-card-foreground/50" size={14} />
                    <Typography className="text-card-foreground/50">
                      {formattedStartTime}
                    </Typography>
                  </View>
                  {location ? (
                    <View className="flex flex-1 flex-row items-center gap-1.5">
                      <Icon name="MapPin" className="text-card-foreground/50 shrink-0" size={14} />
                      <Typography className="text-card-foreground/50 flex-1" numberOfLines={1}>
                        {location}
                      </Typography>
                    </View>
                  ) : null}
                </View>
                {registrationCount !== undefined && Number(totalCapacity) > 0 && (
                  <Chip size="sm" variant="soft">
                    <Chip.Label>
                      {registrationCount}/{totalCapacity}
                    </Chip.Label>
                  </Chip>
                )}
              </View>
            </View>
          </Card.Body>
        </Card>
      </TouchableOpacity>
    </Link>
  );
});

export default EventItem;
