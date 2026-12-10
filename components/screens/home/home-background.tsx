import { Platform, StyleSheet, useWindowDimensions, View, type ViewStyle } from 'react-native';
import { Defs, RadialGradient, Rect, Stop, Svg } from 'react-native-svg';
import { useUniwind } from 'uniwind';

type BlobConfig = {
  id: string;
  cx: number;
  cy: number;
  r: number;
  color: string;
  opacity: number;
};

const FALLOFF_STOPS = [
  { offset: '0%', factor: 1 },
  { offset: '35%', factor: 0.58 },
  { offset: '65%', factor: 0.22 },
  { offset: '85%', factor: 0.06 },
  { offset: '100%', factor: 0 },
] as const;

const HomeBackground = () => {
  const { width, height } = useWindowDimensions();
  const { theme } = useUniwind();
  const isDark = theme === 'dark';

  const baseRadius = Math.min(width, height);

  const blobs: BlobConfig[] = [
    {
      id: 'home-blob-top-right',
      cx: width * 0.93,
      cy: height * 0.08,
      r: baseRadius * 0.72,
      color: isDark ? '#e74c3c' : '#ef4444',
      opacity: isDark ? 0.35 : 0.28,
    },
    {
      id: 'home-blob-bottom-left',
      cx: width * 0.1,
      cy: height * 0.1,
      r: baseRadius * 0.68,
      color: isDark ? '#52B0EC' : '#3b82f6',
      opacity: isDark ? 0.28 : 0.22,
    },
  ];

  const containerStyle: ViewStyle =
    Platform.OS === 'web'
      ? ({ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0 } as unknown as ViewStyle)
      : StyleSheet.absoluteFill;

  return (
    <View pointerEvents="none" style={containerStyle}>
      <Svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        style={StyleSheet.absoluteFill}>
        <Defs>
          {blobs.map((blob) => (
            <RadialGradient
              key={blob.id}
              id={blob.id}
              gradientUnits="userSpaceOnUse"
              cx={blob.cx}
              cy={blob.cy}
              rx={blob.r}
              ry={blob.r}
              fx={blob.cx}
              fy={blob.cy}>
              {FALLOFF_STOPS.map(({ offset, factor }) => (
                <Stop
                  key={offset}
                  offset={offset}
                  stopColor={blob.color}
                  stopOpacity={blob.opacity * factor}
                />
              ))}
            </RadialGradient>
          ))}
        </Defs>
        {blobs.map((blob) => (
          <Rect key={blob.id} x={0} y={0} width={width} height={height} fill={`url(#${blob.id})`} />
        ))}
      </Svg>
    </View>
  );
};

export default HomeBackground;
