import EventItem from '@/components/event-item';
import Header from '@/components/header';
import { useEvents } from '@/lib/hooks/useEvents';
import { isAfter, isThisWeek } from 'date-fns';
import { StatusBar } from 'expo-status-bar';
import { Typography } from 'heroui-native';
import { ActivityIndicator, ScrollView, Text, View } from 'react-native';
import { event } from 'react-native/types_generated/Libraries/Animated/AnimatedExports';

const EventsPage = () => {
  const events = useEvents();

  if (events.isLoading) {
    return (
      <View className="h-full flex-row items-center justify-center space-x-3">
        <StatusBar style="auto" />
        <ActivityIndicator size="large" color="#dc2626" />
        <Text className="text-xl font-semibold text-red-600">Laster inn...</Text>
      </View>
    );
  }

  if (events.isError || !events.data) {
    return (
      <View className="flex-1 items-center justify-center">
        <StatusBar style="auto" />
        <Text className="text-base text-red-600">Klarer ikke å laste inn arrangementer.</Text>
      </View>
    );
  }

  // const mapEvents = (eventTypes: EventTypeEnum[]) => {
  //   return events.data.results
  //     .filter((event) => eventTypes.includes(event.eventType))
  //     .slice(0, EVENTS_LIMIT)
  //     .map((event) => <EventItem key={event.id} id={event.id} event={event} />);
  // };

  // const eventPresentations = mapEvents(presentations);
  // const eventOthers = mapEvents(others);

  const thisWeek = events.data.pages
    .flatMap((p) => p.results)
    .filter((e) => isThisWeek(e.startTime) && isAfter(e.startTime, new Date()));

  const later = events.data.pages
    .flatMap((p) => p.results)
    .filter((e) => !isThisWeek(e.startTime) && isAfter(e.startTime, new Date()));

  return (
    <>
      <Header className="bg-background" />
      <ScrollView
        className="bg-background h-4/5 w-full flex-1 px-4"
        contentContainerClassName="pb-safe-offset-30">
        <Typography type="h1">Denne uken</Typography>
        {thisWeek.map((e) => (
          <EventItem
            eventType={e.eventType}
            id={e.id}
            startTime={e.startTime}
            title={e.title}
            key={e.id}
          />
        ))}
        <Typography type="h1">Senere</Typography>
        {later.map((e) => (
          <EventItem
            eventType={e.eventType}
            id={e.id}
            startTime={e.startTime}
            title={e.title}
            key={e.id}
          />
        ))}
        {/* <View className="mb-5 flex-col items-center gap-2.5 space-y-5 p-4">
          {eventPresentations}
        </View>
        <Text className="pl-4 text-2xl font-semibold">Sosialt</Text>
        <View className="flex-col items-center gap-2.5 space-y-5 p-4">{eventOthers}</View> */}
      </ScrollView>
    </>
  );
};

export default EventsPage;
