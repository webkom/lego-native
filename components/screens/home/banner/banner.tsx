import Icon from '@/components/icon';
import { Image as ExpoImage } from 'expo-image';
import { LinearGradient as ExpoLinearGradient } from 'expo-linear-gradient';
import { cn, Typography } from 'heroui-native';
import { createElement } from 'react';
import { Linking, TouchableOpacity, View } from 'react-native';
import { withUniwind } from 'uniwind';
import {
  BannerContentProps,
  BannerProps,
  BannerTheme,
  getBannerVariant,
  isCustomBanner,
  rotateGradient,
} from './banner-themes';
import BannerCountdown from './banner-countdown';

export type { BannerContentProps, BannerProps } from './banner-themes';

const Image = withUniwind(ExpoImage);
const LinearGradient = withUniwind(ExpoLinearGradient);

const Banner = ({ banner, ...viewProps }: BannerProps) => {
  const { link, color } = banner;
  const isLink = Boolean(link);

  const handlePress = () => {
    if (!link) return;
    Linking.openURL(link).catch((err) => {
      console.warn('Failed to open banner link:', link, err);
    });
  };

  const variant = getBannerVariant(color);
  const contentProps: BannerContentProps = { banner, isLink, ...viewProps };
  const content = isCustomBanner(variant) ? (
    createElement(variant, contentProps)
  ) : (
    <DefaultBannerContent {...contentProps} theme={variant} />
  );

  // Only show press feedback if the banner has a link
  if (isLink) {
    return (
      <TouchableOpacity onPress={handlePress} activeOpacity={0.7}>
        {content}
      </TouchableOpacity>
    );
  }

  return content;
};

type DefaultBannerContentProps = BannerContentProps & { theme: BannerTheme };
const DefaultBannerContent = ({
  theme,
  banner,
  isLink,
  className,
  ...viewProps
}: DefaultBannerContentProps) => {
  const { header, subheader, countdownEndDate, countdownEndMessage } = banner;
  const hasBorderGradient = Boolean(theme.borderGradient);

  return (
    <View
      className={cn(
        'w-full gap-2 overflow-hidden rounded-3xl',
        theme.containerClassName,
        className
      )}
      {...viewProps}>
      {(theme.borderGradient || theme.backgroundImage) && (
        <View className="absolute inset-0 z-0">
          {theme.borderGradient && (
            <LinearGradient
              className="absolute inset-0 rounded-3xl"
              colors={theme.borderGradient.colors}
              dither
              {...rotateGradient(theme.borderGradient.angle)}
            />
          )}
          <View
            className={cn(
              'absolute z-10 overflow-hidden',
              hasBorderGradient ? 'inset-0.5 rounded-[22px]' : 'inset-0 rounded-3xl',
              theme.innerClassName
            )}>
            {theme.backgroundImage && (
              <Image source={theme.backgroundImage} className="h-full w-full" contentFit="cover" />
            )}
          </View>
        </View>
      )}
      <View className={cn('z-20 flex flex-1 flex-col justify-center p-5', isLink && 'pr-10')}>
        <Typography className={cn(theme.headerClassName)} type="h4" numberOfLines={2}>
          {header}
        </Typography>
        {subheader && (
          <Typography className={cn(theme.subheaderClassName)} type="body-sm">
            {subheader}
          </Typography>
        )}
        {countdownEndDate && (
          <BannerCountdown
            endDate={countdownEndDate}
            endMessage={countdownEndMessage}
            className={theme.headerClassName}
          />
        )}
      </View>
      {isLink && (
        <Icon
          name="ExternalLink"
          size={16}
          className={cn('absolute bottom-4 right-4 z-20', theme.subheaderClassName)}
        />
      )}
    </View>
  );
};

export default Banner;
