import Dialog from '@/components/dialog';
import Icon from '@/components/icon';
import Achievements from '@/components/screens/profile/achievements';
import { useAuth } from '@/lib/hooks/useAuth';
import { useUser } from '@/lib/hooks/useUser';
import { Image as ExpoImage } from 'expo-image';
import { Link } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Button, Typography } from 'heroui-native';
import { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { SafeAreaView as RNSafeAreaView } from 'react-native-safe-area-context';
import { withUniwind } from 'uniwind';

const Image = withUniwind(ExpoImage);

const SafeAreaView = withUniwind(RNSafeAreaView);

const ProfilePage = () => {
  const [show, setShow] = useState(false);
  const { signOut } = useAuth();

  const user = useUser();
  return (
    <SafeAreaView edges={['left', 'right']} className="h-full w-full flex-1">
      {/* <Header className="absolute z-50" /> */}
      <StatusBar style="auto" />
      <ScrollView
        className="w-full flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerClassName="pb-safe-offset-30 pt-safe-offset-2">
        <Image
          source={user?.profilePicture}
          alt="Profilbilde"
          className="h-90 w-full rounded-full object-cover"
        />

        <View className="mx-auto flex w-full flex-col items-center gap-2.5 px-4">
          <Text
            style={{ fontFamily: 'RobotoFlex_400Regular' }}
            className="text-foreground mt-2.5 text-center text-3xl font-bold">
            {user?.fullName}
          </Text>

          {user.achievements && <Achievements achievements={user.achievements} />}

          <View className="mt-10 flex w-full flex-col gap-1">
            <Link href={`https://abakus.no/users/${user?.username}/settings/profile`} className="">
              <Button variant="secondary">
                <View className="flex w-full flex-row items-center justify-center gap-2.5">
                  <Icon
                    name="ExternalLink"
                    className="text-surface-secondary-foreground"
                    size={18}
                  />
                  <Typography className="text-surface-secondary-foreground">Administrer</Typography>
                </View>
              </Button>
            </Link>
            <Button variant="danger" onPress={() => setShow((prev) => !prev)}>
              <Icon name="LogOut" size={18} className="text-danger-foreground" />
              <Typography className="text-danger-foreground">Logg ut</Typography>
            </Button>
          </View>
        </View>
      </ScrollView>

      <Dialog
        show={show}
        onDismiss={() => setShow(false)}
        className="flex flex-col items-center justify-evenly">
        <Typography className="text-surface-secondary-foreground mx-auto text-center text-3xl font-bold">
          Er du sikker på at du vil logge ut?
        </Typography>
        <View className="w-full flex-col gap-2.5">
          <Button className="flex-1 rounded-full" size="lg" onPress={() => signOut()}>
            <Text className="text-on-error text-xl">Logg ut</Text>
          </Button>
        </View>
      </Dialog>
    </SafeAreaView>
  );
};

export default ProfilePage;
