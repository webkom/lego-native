import Icon from '@/components/icon';
import { components } from '@/lib/types/schema';
import { LinearGradient } from 'expo-linear-gradient';
import { cn, Typography } from 'heroui-native';
import { ComponentProps } from 'react';
import { Linking, TouchableOpacity, View } from 'react-native';
import Animated, { cubicBezier } from 'react-native-reanimated';
import { withUniwind } from 'uniwind';

const AnimatedView = withUniwind(Animated.View);

type BannerProps = {} & Omit<components['schemas']['Banner'], 'id'> & ComponentProps<typeof View>;
const Banner = ({ link, ...props }: BannerProps) => {
  const handlePress = () => {
    if (link) {
      Linking.openURL(link);
    }
  };

  // Only show press feedback if the banner has a link
  if (link)
    return (
      <TouchableOpacity onPress={handlePress} activeOpacity={0.7}>
        <BannerContent {...props} isLink />
      </TouchableOpacity>
    );

  return <BannerContent {...props} />;
};

type BannerContentProps = BannerProps & { isLink?: boolean };
const BannerContent = ({
  color,
  header,
  subheader,
  countdownEndDate,
  countdownEndMessage,
  isLink,
  className,
  ...props
}: BannerContentProps) => {
  return (
    <View className={cn('bg-surface-secondary w-full gap-2 rounded-3xl', className)} {...props}>
      <LinearGradient
        colors={['#ff0000', '#000000']}
        className="absolute left-0 top-0 h-full w-full overflow-hidden rounded-3xl opacity-30"
        end={{ x: 0, y: 0 }}
      />
      <AnimatedView
        className="absolute -z-10 h-full w-full rounded-3xl bg-red-500/50"
        style={{
          animationName: {
            '75%, 100%': {
              transform: [{ scaleX: 1.05 }, { scaleY: 1.25 }], // or scale: 2 for a full Tailwind ping
              opacity: 0,
            },
          },
          animationDuration: '2s',
          animationTimingFunction: cubicBezier(0, 0, 0.2, 1),
          animationIterationCount: 'infinite',
        }}
      />
      <View className="flex flex-1 flex-row items-center justify-between gap-2 pr-5">
        <View className="flex flex-col gap-0 px-5 py-5">
          <Typography className="text-foreground" type="h4" numberOfLines={2}>
            {header}
          </Typography>
          <Typography type="body-sm">{subheader}</Typography>
        </View>
        {isLink && (
          <Icon
            name="ExternalLink"
            size={20}
            className="text-surface-secondary-foreground shrink-0"
          />
        )}
      </View>
    </View>
  );
};

export default Banner;
