import EventItem from '@/components/event-item';
import Header from '@/components/header';
import { EventDigestItem } from '@/components/screens/event/types';
import { EventsFilterMenu } from '@/components/screens/events/events-filter-menu';
import {
  EventsEmptyState,
  EventsErrorState,
  EventsLoadingState,
} from '@/components/screens/events/events-list-states';
import {
  buildEventSections,
  EventSection,
  getEventsQuery,
} from '@/components/screens/events/utils';
import { eventFilterAtom } from '@/lib/atoms/event-filter-atom';
import { useDebounce } from '@/lib/hooks/useDebounce';
import { useEvents } from '@/lib/hooks/useEvents';
import { Typography } from 'heroui-native';
import { useAtomValue } from 'jotai';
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

const ItemSeparator = () => <View className="h-3" />;
const SectionSeparator = () => <View className="h-3" />;
const ListHeader = () => (
  <View className="flex flex-col gap-2">
    <Header />
    <View className="flex-row items-center pb-1 pl-4">
      <EventsFilterMenu />
    </View>
  </View>
);

const keyExtractor = (item: EventDigestItem) => item.id.toString();

const EventsPage = () => {
  const insets = useSafeAreaInsets();
  const filters = useAtomValue(eventFilterAtom);
  const debouncedFilters = useDebounce(filters, 300);
  const {
    data,
    isLoading,
    isError,
    refetch,
    isRefetching,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useEvents(getEventsQuery(debouncedFilters));

  const sections = useMemo(
    () => buildEventSections(data?.pages, debouncedFilters),
    [data?.pages, debouncedFilters]
  );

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
          cover={item.cover}
          location={item.location}
          eventStatusType={item.eventStatusType}
          activationTime={item.activationTime}
          isAdmitted={item.isAdmitted}
          userReg={item.userReg}
          variant="large"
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
