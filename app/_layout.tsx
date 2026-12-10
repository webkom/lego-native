import { PushNotificationsProvider } from '@/components/PushNotificationsProvider';
import { userAtom } from '@/lib/atoms/user-atom';
import { PixelifySans_400Regular, useFonts } from '@expo-google-fonts/pixelify-sans';
import { PortalProvider } from '@gorhom/portal';
import { PortalHost } from '@rn-primitives/portal';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { DarkTheme, DefaultTheme, Stack, ThemeProvider, usePathname, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { HeroUINativeProvider } from 'heroui-native';
import { useAtomValue } from 'jotai/react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import 'react-native-reanimated';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useUniwind } from 'uniwind';
import { useEffect } from 'react';
import { UniwindStyles } from '@/components/uniwind-styles';

const globalForQueryClient = globalThis as unknown as {
  queryClient?: QueryClient;
};

const queryClient = (globalForQueryClient.queryClient ??= new QueryClient());

const Layout = () => {
  useFonts({
    PixelifySans_400Regular,
  });

  const user = useAtomValue(userAtom);
  const { theme } = useUniwind();
  const router = useRouter();
  const pathName = usePathname();

  useEffect(() => {
    if (!router) return;
    if (pathName?.includes('/non-authed')) return;

    if (!user) {
      router.replace('/non-authed/sign-in');
    }
  }, [router, user, pathName]);

  return (
    <QueryClientProvider client={queryClient}>
      <UniwindStyles />
      <ThemeProvider value={theme === 'dark' ? DarkTheme : DefaultTheme}>
        <GestureHandlerRootView className="bg-background flex-1">
          <SafeAreaProvider>
            <HeroUINativeProvider>
              <PortalProvider>
                <PushNotificationsProvider isLoggedIn={user?.id !== undefined}>
                  <StatusBar style="auto" />
                  <Stack
                    screenOptions={{
                      headerShown: false,
                    }}
                  />
                  <PortalHost />
                </PushNotificationsProvider>
              </PortalProvider>
            </HeroUINativeProvider>
          </SafeAreaProvider>
        </GestureHandlerRootView>
      </ThemeProvider>
    </QueryClientProvider>
  );
};

export default Layout;
