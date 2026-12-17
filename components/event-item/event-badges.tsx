import Icon from '@/components/icon';
import { EventDigestItem } from '@/components/screens/event/types';
import {
  formatEventRegistrationStatus,
  getEventRegistrationStatus,
} from '@/lib/eventRegistrationStatus';
import { Chip, Typography } from 'heroui-native';
import { View } from 'react-native';

export type EventBadgesProps = Pick<
  EventDigestItem,
  | 'registrationCount'
  | 'totalCapacity'
  | 'eventStatusType'
  | 'activationTime'
  | 'isAdmitted'
  | 'userReg'
> & { isPastEvent?: boolean };

const EventBadges = ({
  registrationCount,
  totalCapacity,
  eventStatusType,
  activationTime,
  isAdmitted,
  userReg,
  isPastEvent = false,
}: EventBadgesProps) => {
  const status = getEventRegistrationStatus({
    eventStatusType,
    activationTime,
    isAdmitted,
    userReg,
  });
  const statusLabel = formatEventRegistrationStatus(status, { isPastEvent });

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
        <Chip.Label>{statusLabel}</Chip.Label>
      </Chip>
    </View>
  );
};

export default EventBadges;
