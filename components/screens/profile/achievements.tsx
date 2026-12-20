import { components } from '@/lib/types/schema';
import { Image as ExpoImage } from 'expo-image';
import { Surface, Typography } from 'heroui-native';
import { useMemo } from 'react';
import { View } from 'react-native';
import { withUniwind } from 'uniwind';
import { getAchievementInfo } from './utils';

const Image = withUniwind(ExpoImage);

type User = components['schemas']['CurrentUser'];
type AchievementsProps = {
  achievements: User['achievements'];
};

const Achievements = ({ achievements }: AchievementsProps) => {
  const sortedAchievements = useMemo(() => {
    return achievements
      .filter((achievement) => getAchievementInfo(achievement as any))
      .sort((a, b) => {
        const aInfo = getAchievementInfo(a as any);
        const bInfo = getAchievementInfo(b as any);
        if (!aInfo || !bInfo) {
          return 0;
        }

        if (bInfo.rarity === aInfo.rarity) {
          // Keep the rank trophy ahead when rarities match.
          if (b.identifier === 'event_rank') {
            return 1;
          }

          if (a.identifier === 'event_rank') {
            return -1;
          }

          return 0;
        }

        return bInfo.rarity - aInfo.rarity;
      });
  }, [achievements]);
  return (
    <View className="flex flex-row flex-wrap gap-2">
      {sortedAchievements.map((a) => {
        const info = getAchievementInfo(a as any);
        return (
          <Surface key={a.id + 'achievement'} className="flex flex-col items-center">
            <Image source={info?.image} alt="Trofebilde" className="h-20 w-20" />
            <Typography>{info?.name}</Typography>
          </Surface>
        );
      })}
    </View>
  );
};

export default Achievements;
