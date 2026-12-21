import { useCountdown } from '@/lib/hooks/useCountdown';
import { cn, Typography } from 'heroui-native';
import { View } from 'react-native';

type Props = {
  endDate: string;
  endMessage?: string | null;
  className?: string;
};

const BannerCountdown = ({ endDate, endMessage, className }: Props) => {
  const { isExpired, days, hours, minutes, seconds } = useCountdown(endDate);

  if (isExpired) {
    return (
      <Typography className={cn('text-center', className)} type="body-sm">
        {endMessage || 'Tiden er ute!'}
      </Typography>
    );
  }

  const units = [
    { key: 'days', value: days, label: days === 1 ? 'dag' : 'dager' },
    { key: 'hours', value: hours, label: hours === 1 ? 'time' : 'timer' },
    { key: 'minutes', value: minutes, label: 'min' },
    { key: 'seconds', value: seconds, label: 'sek' },
  ];

  return (
    <View className="flex-row justify-center gap-4 py-2">
      {units.map(({ key, value, label }) => (
        <View key={key} className="items-center">
          <Typography className={cn('tabular-nums', className)} type="h4">
            {String(value).padStart(2, '0')}
          </Typography>
          <Typography className={className} type="body-sm">
            {label}
          </Typography>
        </View>
      ))}
    </View>
  );
};

export default BannerCountdown;
