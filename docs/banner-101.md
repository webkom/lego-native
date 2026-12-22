# Banner 101

All banner variants are registered in `BANNER_THEMES` inside [`components/screens/home/banner/banner-themes.ts`](../components/screens/home/banner/banner-themes.ts), keyed by `ColorEnum`. Unmapped colors fall back to `DEFAULT_BANNER_THEME`.

## Declarative theme

Add a `BannerTheme` object to `BANNER_THEMES`:

```ts
export const BANNER_THEMES: Partial<Record<BannerColor, BannerVariant>> = {
  christmas: {
    containerClassName: 'bg-surface-secondary',
    innerClassName: 'bg-surface-secondary',
    borderGradient: {
      colors: ['#e3ac72', '#e3ac7210'],
      angle: 5,
    },
    backgroundImage: require('@/assets/images/banner/christmas-banner.svg'),
    headerClassName: 'text-white',
    subheaderClassName: 'text-white',
    iconClassName: 'text-white',
  },
};
```

## Custom component

Create a component using `BannerContentProps` (exported from `banner-themes.ts`) and register it in `BANNER_THEMES`:

```tsx
import { Typography } from 'heroui-native';
import { View } from 'react-native';
import { BannerContentProps } from './banner-themes';

export const EasterBanner = ({ banner }: BannerContentProps) => (
  <View className="w-full rounded-3xl bg-yellow-300 p-5">
    <Typography className="text-black" type="h4">
      {banner.header}
    </Typography>
    {banner.subheader && (
      <Typography className="text-black/80" type="body-sm">
        {banner.subheader}
      </Typography>
    )}
  </View>
);
```

```ts
// components/screens/home/banner/banner-themes.ts
export const BANNER_THEMES: Partial<Record<BannerColor, BannerVariant>> = {
  christmas: {
    /* ... */
  },
  easter: EasterBanner,
};
```
