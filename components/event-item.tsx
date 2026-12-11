import { format } from 'date-fns';
import { nb } from 'date-fns/locale';
import { LinearGradient as ExpoLinearGradient } from 'expo-linear-gradient';
import { Link } from 'expo-router';
import { Card, Chip, Typography } from 'heroui-native';
import { memo } from 'react';
import { TouchableOpacity, View } from 'react-native';
import { withUniwind } from 'uniwind';
import { EventTypeConfig } from '../lib/types/eventColors';
import { EventDigestItem } from './screens/event/types';
import { rotateGradient } from './screens/home/banner/banner-themes';

const LinearGradient = withUniwind(ExpoLinearGradient);

type EventItemProps = EventDigestItem;

const EventItem = memo(function EventItem({
  id,
  eventType,
  startTime,
  title,
  totalCapacity,
  registrationCount,
}: EventItemProps) {
  const eventColor = EventTypeConfig[eventType]?.color ?? '#94a3b8';
  const formattedStartTime = format(new Date(startTime), 'eeeeee dd. MMM HH:mm', {
    locale: nb,
  });

  return (
    <Link href={`/authed/(stacks)/event/${id}`} asChild>
      <TouchableOpacity className="w-full" activeOpacity={0.7}>
        <Card className="flex-row gap-3 overflow-hidden rounded-2xl py-0">
          <LinearGradient
            className="-left-2/5 absolute top-0 h-full w-3/4 opacity-50"
            colors={[eventColor, `${eventColor}00`]}
            dither
            {...rotateGradient(15)}
          />
          <Card.Body className="relative flex-1 flex-row gap-3 py-2">
            <View
              className="h-full w-2 shrink-0 rounded-full"
              style={{
                backgroundColor: eventColor,
              }}
            />
            <View className="flex flex-1 flex-col gap-1">
              <Card.Title numberOfLines={1}>{title}</Card.Title>
              <View className="flex flex-row items-center justify-between gap-2">
                <Card.Description className="text-foreground">
                  <Typography>{formattedStartTime}</Typography>
                </Card.Description>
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
