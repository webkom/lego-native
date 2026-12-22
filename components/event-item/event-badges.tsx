import Icon from '@/components/icon';
import { EventDigestItem } from '@/components/screens/event/types';
import {
  EventRegistrationStatus,
  formatEventRegistrationStatus,
  getEventRegistrationStatus,
} from '@/lib/eventRegistrationStatus';
import { Chip, type ChipProps } from 'heroui-native';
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

const getStatusBadgeAppearance = (
  status: EventRegistrationStatus
): {
  color: ChipProps['color'];
  icon?: 'Check' | 'Clock';
  iconClassName?: string;
} => {
  switch (status.kind) {
    case 'admitted':
      return { color: 'success', icon: 'Check', iconClassName: 'text-success' };
    case 'waitlisted':
      return { color: 'warning', icon: 'Clock', iconClassName: 'text-warning' };
    case 'opens_at':
      return {
        color: 'default',
        icon: 'Clock',
        iconClassName: 'text-default-foreground/70',
      };
    default:
      return { color: 'default' };
  }
};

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
  const statusAppearance = getStatusBadgeAppearance(status);
  const hasCapacity = Number(totalCapacity) > 0;

  return (
    <View className="flex flex-row flex-wrap items-center gap-1.5">
      {hasCapacity && (
        <Chip size="sm" variant="soft" color="default">
          <Icon name="Users" size={12} className="text-default-foreground/70" />
          <Chip.Label className="tabular-nums">
            {registrationCount !== undefined
              ? `${registrationCount}/${totalCapacity}`
              : `${totalCapacity} plasser`}
          </Chip.Label>
        </Chip>
      )}

      <Chip size="sm" variant="soft" color={statusAppearance.color}>
        {statusAppearance.icon && (
          <Icon name={statusAppearance.icon} size={12} className={statusAppearance.iconClassName} />
        )}
        <Chip.Label>{statusLabel}</Chip.Label>
      </Chip>
    </View>
  );
};

export default EventBadges;
