import Icon from '@/components/icon';
import { Image as ExpoImage } from 'expo-image';
import { LinearGradient as ExpoLinearGradient } from 'expo-linear-gradient';
import { cn, Typography } from 'heroui-native';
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

export type { BannerContentProps, BannerProps } from './banner-themes';

const Image = withUniwind(ExpoImage);
const LinearGradient = withUniwind(ExpoLinearGradient);

const Banner = ({ link, ...props }: BannerProps) => {
  const handlePress = () => {
    if (link) {
      Linking.openURL(link);
    }
  };

  const renderContent = (isLink?: boolean) => {
    const contentProps: BannerContentProps = { ...props, isLink };
    const variant = getBannerVariant(props.color);

    if (isCustomBanner(variant)) {
      const CustomBanner = variant;
      return <CustomBanner {...contentProps} />;
    }

    return <DefaultBannerContent {...contentProps} theme={variant} />;
  };

  // Only show press feedback if the banner has a link
  if (link)
    return (
      <TouchableOpacity onPress={handlePress} activeOpacity={0.7}>
        {renderContent(true)}
      </TouchableOpacity>
    );

  return renderContent(false);
};

type DefaultBannerContentProps = BannerContentProps & { theme: BannerTheme };
const DefaultBannerContent = ({
  theme,
  color: _color,
  header,
  subheader,
  countdownEndDate,
  countdownEndMessage,
  isLink,
  className,
  ...props
}: DefaultBannerContentProps) => {
  const hasBorderGradient = Boolean(theme.borderGradient);

  return (
    <View
      className={cn(
        'w-full gap-2 overflow-hidden rounded-3xl',
        theme.containerClassName,
        className
      )}
      {...props}>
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
              hasBorderGradient ? 'inset-0.75 rounded-[21px]' : 'inset-0 rounded-3xl',
              theme.innerClassName
            )}>
            {theme.backgroundImage && (
              <Image source={theme.backgroundImage} className="h-full w-full" contentFit="cover" />
            )}
          </View>
        </View>
      )}
      <View className="z-20 flex flex-1 flex-row items-center justify-between gap-2 pr-5">
        <View className="flex flex-col gap-0 px-5 py-5">
          <Typography className={theme.headerClassName} type="h4" numberOfLines={2}>
            {header}
          </Typography>
          {subheader && (
            <Typography className={theme.subheaderClassName} type="body-sm">
              {subheader}
            </Typography>
          )}
        </View>
        {isLink && (
          <Icon name="ExternalLink" size={20} className={cn('shrink-0', theme.iconClassName)} />
        )}
      </View>
    </View>
  );
};

export default Banner;
