import { components } from '@/lib/types/schema';
import { ImageSource } from 'expo-image';
import { ComponentProps, ComponentType } from 'react';
import { View } from 'react-native';

export type BannerData = components['schemas']['Banner'];
export type BannerColor = components['schemas']['ColorEnum'];

export type BannerProps = {
  banner: BannerData;
} & ComponentProps<typeof View>;

export type BannerContentProps = BannerProps & { isLink: boolean };

export type BannerTheme = {
  /** Outer container background class */
  containerClassName: string;
  /** Inner surface background class (used inside the gradient border when present) */
  innerClassName?: string;
  /** Optional gradient border layer */
  borderGradient?: {
    colors: readonly [string, string, ...string[]];
    angle: number;
  };
  /** Optional background image rendered behind the banner text */
  backgroundImage?: ImageSource;
  /** Foreground classes for header, subheader, and external link icon */
  headerClassName: string;
  subheaderClassName: string;
};

/**
 * A banner variant can either be a declarative `BannerTheme` config or an
 * entirely custom React component receiving `BannerContentProps`.
 */
export type BannerVariant = BannerTheme | ComponentType<BannerContentProps>;

export const isCustomBanner = (
  variant: BannerVariant
): variant is ComponentType<BannerContentProps> =>
  typeof variant === 'function' ||
  (typeof variant === 'object' && variant !== null && '$$typeof' in variant);

const ChristmasImage = require('@/assets/images/banner/christmas-banner.svg');

export const DEFAULT_BANNER_THEME: BannerTheme = {
  containerClassName: 'bg-surface-secondary',
  headerClassName: 'text-accent',
  subheaderClassName: 'text-foreground',
};

export const BANNER_THEMES: Partial<Record<BannerColor, BannerVariant>> = {
  christmas: {
    containerClassName: 'bg-transparent',
    innerClassName: 'bg-transparent',
    borderGradient: {
      colors: ['#e3ac72', '#e3ac7210'],
      angle: 5,
    },
    backgroundImage: ChristmasImage,
    headerClassName: 'text-[#e3ac72]',
    subheaderClassName: 'text-[#e3ac72]',
  },
  easter: {
    containerClassName: 'bg-transparent',
    innerClassName: 'bg-[linear-gradient(135deg,#ffebee,#e1f5fe,#f3e5f5,#e8f5e9)]',
    borderGradient: {
      colors: ['#c9aee9', '#c9aee910'],
      angle: 5,
    },
    headerClassName: 'text-[#6a5687]',
    subheaderClassName: 'text-[#6a5687]',
  },
};

export const getBannerVariant = (color?: BannerColor): BannerVariant => {
  return (color && BANNER_THEMES[color]) || DEFAULT_BANNER_THEME;
};

export const rotateGradient = (deg: number) => {
  const rad = (deg * Math.PI) / 180;
  const dx = Math.sin(rad) / 2;
  const dy = -Math.cos(rad) / 2;

  return {
    start: { x: 0.5 - dx, y: 0.5 - dy },
    end: { x: 0.5 + dx, y: 0.5 + dy },
  };
};
