import Header from '@/components/header';
import Icon from '@/components/icon';
import { Button, Skeleton, Typography } from 'heroui-native';
import { View } from 'react-native';

const SKELETON_SECTIONS = [4, 4];

export const EventsLoadingState = () => (
  <View className="bg-background flex-1">
    <Header />
    <View className="flex flex-col gap-5 px-4 pt-2">
      {SKELETON_SECTIONS.map((count, sectionIndex) => (
        <View key={sectionIndex} className="flex flex-col gap-2">
          <Skeleton className="h-6 w-32 rounded-lg" />
          <View className="flex flex-col gap-2">
            {Array.from({ length: count }).map((_, itemIndex) => (
              <Skeleton key={itemIndex} className="h-17 w-full rounded-2xl" />
            ))}
          </View>
        </View>
      ))}
    </View>
  </View>
);

export const EventsErrorState = ({ onRetry }: { onRetry: () => void }) => (
  <View className="bg-background flex-1">
    <Header />
    <View className="flex-1 items-center justify-center gap-4 px-6">
      <View className="bg-danger/10 h-14 w-14 items-center justify-center rounded-full">
        <Icon name="CircleAlert" size={28} className="text-danger" />
      </View>
      <View className="items-center gap-1">
        <Typography type="h4" className="text-center">
          Kunne ikke laste inn arrangementer
        </Typography>
        <Typography type="body-sm" className="text-muted text-center">
          Sjekk tilkoblingen din og prøv igjen.
        </Typography>
      </View>
      <Button variant="secondary" onPress={onRetry}>
        <Typography className="text-surface-secondary-foreground">Prøv igjen</Typography>
      </Button>
    </View>
  </View>
);

export const EventsEmptyState = () => (
  <View className="items-center justify-center gap-3 px-6 py-16">
    <View className="bg-surface-secondary h-14 w-14 items-center justify-center rounded-full">
      <Icon name="Calendar" size={26} className="text-muted" />
    </View>
    <View className="items-center gap-1">
      <Typography type="h4" className="text-center">
        Ingen kommende arrangementer
      </Typography>
      <Typography type="body-sm" className="text-muted text-center">
        Dra ned for å oppdatere listen.
      </Typography>
    </View>
  </View>
);
