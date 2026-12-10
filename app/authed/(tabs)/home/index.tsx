import Header from '@/components/header';
import ArticlesCarousel from '@/components/screens/home/articles/articles-carousel';
import Banner from '@/components/screens/home/banner/banner';
import EventsDigest from '@/components/screens/home/compact-events/events-digest';
import HomeBackground from '@/components/screens/home/home-background';
import PinnedArticle from '@/components/screens/home/pinned-article/pinned-article';
import Poll from '@/components/screens/home/poll/poll';
import FrontpageQuote from '@/components/screens/home/quotes/frontpage-quotes';
import { useFrontPageData } from '@/lib/hooks/useFrontPageData';
import { usePrivateBanner } from '@/lib/hooks/usePrivateBanner';
import { useRandomQuote } from '@/lib/hooks/useQuotes';
import { format } from 'date-fns';
import { nb } from 'date-fns/locale';
import { RefreshControl, ScrollView, View } from 'react-native';
import { SafeAreaView as RNSafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { withUniwind } from 'uniwind';

const SafeAreaView = withUniwind(RNSafeAreaView);

const HomePage = () => {
  const { events, pinnedArticles, articles, poll, isRefetching, refetch } = useFrontPageData();
  const insets = useSafeAreaInsets();
  const { getNewQuote } = useRandomQuote();
  const { data: banner, refetch: refetchBanner } = usePrivateBanner();

  const refetchHomePageData = () => {
    refetch();
    getNewQuote();
    refetchBanner();
  };

  const presentations = events
    ?.filter((e) => {
      const t = e.eventType;
      return (
        t === 'company_presentation' ||
        t === 'lunch_presentation' ||
        t === 'alternative_presentation' ||
        t === 'course' ||
        t === 'breakfast_talk' ||
        t === 'nexus_event'
      );
    })
    .slice(0, 3);

  const other = events
    ?.filter((e) => {
      const t = e.eventType;
      return t === 'other' || t === 'event' || t === 'social' || t === 'party' || t === 'gala';
    })
    .slice(0, 3);

  return (
    <View className="relative flex-1 overflow-hidden">
      <HomeBackground />
      <SafeAreaView edges={['left', 'right']} className="h-full w-full flex-1">
        <ScrollView
          className="w-full flex-1"
          showsVerticalScrollIndicator={false}
          contentContainerClassName="flex flex-col justify-start gap-5 pb-safe-offset-30"
          refreshControl={
            <RefreshControl
              refreshing={isRefetching}
              onRefresh={refetchHomePageData}
              progressViewOffset={insets.top + 10}
            />
          }>
          <Header />
          <View className="flex flex-col gap-5 px-4">
            {banner && <Banner {...banner} id={undefined} />}
            <EventsDigest presentations={presentations} socialEvents={other} />
            {pinnedArticles?.[0] && (
              <PinnedArticle
                {...pinnedArticles[0]}
                createdAt={format(pinnedArticles[0].createdAt, 'd. LLL', { locale: nb })}
              />
            )}
            <ArticlesCarousel articles={articles} />
            <Poll poll={poll} />
            <FrontpageQuote />
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
};

export default HomePage;
