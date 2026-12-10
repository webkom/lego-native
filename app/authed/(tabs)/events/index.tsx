import EventItem from '@/components/event-item';
import Header from '@/components/header';
import { EventDigestItem } from '@/components/screens/event/types';
import {
  EventsEmptyState,
  EventsErrorState,
  EventsLoadingState,
} from '@/components/screens/events/events-list-states';
import { useEvents } from '@/lib/hooks/useEvents';
import { isAfter, isThisWeek } from 'date-fns';
import { Button, Menu, Typography } from 'heroui-native';
import { useCallback, useMemo } from 'react';
import {
  ActivityIndicator,
  Platform,
  RefreshControl,
  SectionList,
  SectionListData,
  SectionListRenderItem,
  View,
} from 'react-native';
import { SafeAreaView as RNSafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { withUniwind } from 'uniwind';

const SafeAreaView = withUniwind(RNSafeAreaView);

type EventSection = {
  title: string;
  data: EventDigestItem[];
};

const ItemSeparator = () => <View className="h-2" />;
const SectionSeparator = () => <View className="h-3" />;
const ListHeader = () => (
  <View className="flex flex-col gap-2">
    <Header />
    <Menu>
      <Menu.Trigger asChild>
        <Button className="w-fit">
          <Typography>Test</Typography>
        </Button>
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Overlay />
        <Menu.Content presentation="popover">
          <Menu.Close />
          <Menu.Label />
          <Menu.Group>
            <Menu.Item id="test">
              <Menu.ItemIndicator />
              <Menu.ItemTitle>Vis tidligere arrangementer</Menu.ItemTitle>
              <Menu.ItemDescription>Dette er en test</Menu.ItemDescription>
            </Menu.Item>
          </Menu.Group>
        </Menu.Content>
      </Menu.Portal>
    </Menu>
  </View>
);

const keyExtractor = (item: EventDigestItem) => item.id.toString();

const EventsPage = () => {
  const insets = useSafeAreaInsets();
  const {
    data,
    isLoading,
    isError,
    refetch,
    isRefetching,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useEvents();

  const pages = data?.pages;
  const sections = useMemo<EventSection[]>(() => {
    if (!pages) return [];

    const now = new Date();
    const seen = new Set<number>();
    const thisWeek: EventDigestItem[] = [];
    const later: EventDigestItem[] = [];

    for (const page of pages) {
      for (const item of page.results) {
        if (seen.has(item.id)) continue;
        seen.add(item.id);

        const startDate = new Date(item.startTime);
        if (!isAfter(startDate, now)) continue;

        if (isThisWeek(startDate, { weekStartsOn: 1 })) {
          thisWeek.push(item);
        } else {
          later.push(item);
        }
      }
    }

    const result: EventSection[] = [];
    if (thisWeek.length > 0) result.push({ title: 'Denne uken', data: thisWeek });
    if (later.length > 0) result.push({ title: 'Senere', data: later });
    return result;
  }, [pages]);

  const handleRefresh = useCallback(() => {
    refetch();
  }, [refetch]);

  const handleEndReached = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  const renderItem = useCallback<SectionListRenderItem<EventDigestItem, EventSection>>(
    ({ item }) => (
      <View className="px-4">
        <EventItem
          id={item.id}
          title={item.title}
          startTime={item.startTime}
          eventType={item.eventType}
          totalCapacity={item.totalCapacity}
          registrationCount={item.registrationCount}
        />
      </View>
    ),
    []
  );

  const renderSectionHeader = useCallback(
    ({ section }: { section: SectionListData<EventDigestItem, EventSection> }) => (
      <Typography type="h4" className="px-4 pb-2 pt-2">
        {section.title}
      </Typography>
    ),
    []
  );

  if (isLoading) return <EventsLoadingState />;
  if (isError || !data) return <EventsErrorState onRetry={handleRefresh} />;

  return (
    <SafeAreaView edges={['left', 'right']} className="bg-background h-full w-full flex-1">
      <SectionList
        sections={sections}
        keyExtractor={keyExtractor}
        renderItem={renderItem}
        renderSectionHeader={renderSectionHeader}
        ListHeaderComponent={ListHeader}
        ListEmptyComponent={EventsEmptyState}
        ListFooterComponent={
          isFetchingNextPage ? (
            <View className="items-center py-6">
              <ActivityIndicator />
            </View>
          ) : null
        }
        ItemSeparatorComponent={ItemSeparator}
        SectionSeparatorComponent={SectionSeparator}
        stickySectionHeadersEnabled={false}
        showsVerticalScrollIndicator={false}
        contentContainerClassName="pb-safe-offset-30"
        onEndReached={handleEndReached}
        onEndReachedThreshold={0.4}
        initialNumToRender={10}
        maxToRenderPerBatch={10}
        windowSize={7}
        removeClippedSubviews={Platform.OS === 'android'}
        refreshControl={
          <RefreshControl
            refreshing={isRefetching && !isFetchingNextPage}
            onRefresh={handleRefresh}
            progressViewOffset={insets.top + 10}
          />
        }
      />
    </SafeAreaView>
  );
};

export default EventsPage;
