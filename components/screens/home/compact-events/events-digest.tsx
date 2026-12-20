import EventItem from '@/components/event-item';
import { cn, Skeleton, Typography } from 'heroui-native';
import { ComponentProps } from 'react';
import { FlatListComponent, TouchableOpacity, View } from 'react-native';
import { EventDigestItem } from '../../event/types';
import { eventFilterAtom, EventFilters } from '@/lib/atoms/event-filter-atom';
import { router } from 'expo-router';
import { useSetAtom } from 'jotai';

type EventsDigestProps = {
  socialEvents?: EventDigestItem[];
  presentations?: EventDigestItem[];
} & ComponentProps<typeof View>;

const EventsDigest = ({ socialEvents, presentations, className, ...props }: EventsDigestProps) => {
  const setFilters = useSetAtom(eventFilterAtom);
  const sections: { title: string; data?: EventDigestItem[]; filters?: EventFilters }[] = [
    {
      title: 'Bedpres og kurs',
      data: presentations,
      filters: {
        company_presentation: true,
        course: true,
        social: false,
        other: false,
        show_earlier: false,
      },
    },
    {
      title: 'Sosialt',
      data: socialEvents,
      filters: {
        company_presentation: false,
        course: false,
        other: false,
        show_earlier: false,
        social: true,
      },
    },
  ];

  return (
    <View className={cn('flex w-full flex-col gap-4', className)} {...props}>
      {socialEvents === undefined && (
        <>
          <Skeleton className="w-30 h-5 rounded-lg" />
          <View className="flex w-full flex-col gap-1">
            <Skeleton className="h-17 w-full rounded-2xl" />
            <Skeleton className="h-17 w-full rounded-2xl" />
            <Skeleton className="h-17 w-full rounded-2xl" />
          </View>
        </>
      )}
      {presentations === undefined && (
        <>
          <Skeleton className="w-30 h-5 rounded-lg" />
          <View className="flex w-full flex-col gap-1">
            <Skeleton className="h-17 w-full rounded-2xl" />
            <Skeleton className="h-17 w-full rounded-2xl" />
            <Skeleton className="h-17 w-full rounded-2xl" />
          </View>
        </>
      )}
      {presentations !== undefined &&
        socialEvents !== undefined &&
        sections.map(({ title, data, filters }) => (
          <View key={title} className="flex flex-col gap-2">
            <TouchableOpacity
              onPress={() => {
                if (filters) {
                  setFilters(filters);
                }
                router.push('/authed/(tabs)/events/');
              }}>
              <Typography type="h4">{title}</Typography>
            </TouchableOpacity>
            {data?.map((item) => (
              <EventItem key={item.id.toString()} {...item} />
            ))}
          </View>
        ))}
    </View>
  );
};

export default EventsDigest;
