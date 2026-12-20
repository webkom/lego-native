import Icon from '@/components/icon';
import { eventFilterAtom, EventFilters } from '@/lib/atoms/event-filter-atom';
import { EventTypeConfig, EventTypeEnum } from '@/lib/types/eventColors';
import { LinearGradient as ExpoLinearGradient } from 'expo-linear-gradient';
import { Button, Chip, colorKit, Menu, useThemeColor } from 'heroui-native';
import { useAtom } from 'jotai';
import { AnimatePresence, MotiView } from 'moti';
import { ScrollView, View } from 'react-native';
import { withUniwind } from 'uniwind';

const LinearGradient = withUniwind(ExpoLinearGradient);

const FilterLabel: Record<keyof EventFilters, string> = {
  company_presentation: 'Bedpres',
  course: 'Kurs',
  other: 'Annet',
  show_earlier: 'Tidligere',
  social: 'Sosialt',
};

export const EventsFilterMenu = () => {
  const [iconColor, backgroundColor] = useThemeColor(['accent-soft-foreground', 'background']);
  const transparentBackground = colorKit.setAlpha(backgroundColor, 0).hex();
  const [selectedFilters, setSelectedFilters] = useAtom(eventFilterAtom);

  return (
    <View className="flex-1 flex-row items-center">
      <Menu presentation="bottom-sheet">
        <Menu.Trigger asChild>
          <Button variant="secondary" size="sm">
            <Icon name="SlidersHorizontal" size={15} color={iconColor} />
            <Button.Label>Filtre</Button.Label>
          </Button>
        </Menu.Trigger>
        <Menu.Portal>
          <Menu.Overlay />
          <Menu.Content presentation="bottom-sheet">
            <Menu.Label>Filtre</Menu.Label>
            <Menu.Group
              selectionMode="multiple"
              selectedKeys={Object.entries(selectedFilters)
                .filter((e) => e[1])
                .map((e) => e[0])}
              onSelectionChange={(keys) => {
                setSelectedFilters(
                  (prev) =>
                    Object.fromEntries(
                      Object.keys(prev).map((key) => [key, keys.has(key)])
                    ) as typeof prev
                );
              }}
              shouldCloseOnSelect={false}>
              <Menu.Item id="company_presentation">
                <Menu.ItemIndicator />
                <Menu.ItemTitle>
                  <View
                    className="size-2 rounded-full"
                    style={{ backgroundColor: EventTypeConfig.company_presentation.color }}
                  />{' '}
                  Bedpres
                </Menu.ItemTitle>
              </Menu.Item>
              <Menu.Item id="course">
                <Menu.ItemIndicator />
                <Menu.ItemTitle className="flex flex-row gap-2">
                  <View
                    className="size-2 rounded-full"
                    style={{ backgroundColor: EventTypeConfig.course.color }}
                  />{' '}
                  Kurs
                </Menu.ItemTitle>
              </Menu.Item>
              <Menu.Item id="social">
                <Menu.ItemIndicator />

                <Menu.ItemTitle>
                  <View
                    className="size-2 rounded-full"
                    style={{ backgroundColor: EventTypeConfig.social.color }}
                  />{' '}
                  Sosialt
                </Menu.ItemTitle>
              </Menu.Item>
              <Menu.Item id="other">
                <Menu.ItemIndicator />
                <Menu.ItemTitle>
                  <View
                    className="size-2 rounded-full"
                    style={{ backgroundColor: EventTypeConfig.other.color }}
                  />{' '}
                  Annet
                </Menu.ItemTitle>
              </Menu.Item>
              <Menu.Item id="show_earlier">
                <Menu.ItemIndicator />
                <Menu.ItemTitle>Vis tidligere arrangementer</Menu.ItemTitle>
              </Menu.Item>
            </Menu.Group>
          </Menu.Content>
        </Menu.Portal>
      </Menu>
      <View className="relative flex-1">
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={{ flexGrow: 0 }}
          contentContainerStyle={{
            gap: 6,
            paddingLeft: 16,
            paddingRight: 40,
            alignItems: 'center',
          }}>
          <AnimatePresence>
            {Object.entries(selectedFilters)
              .filter((e) => e[1])
              .map(([key]) => (
                <MotiView
                  key={key}
                  from={{
                    top: 10,
                    opacity: 0,
                  }}
                  animate={{ top: 0, opacity: 1 }}>
                  <Chip variant="secondary" color={'default'}>
                    {EventTypeConfig[key as EventTypeEnum] && (
                      <View
                        className="size-2 rounded-full"
                        style={{
                          backgroundColor: EventTypeConfig[key as EventTypeEnum]?.color,
                        }}
                      />
                    )}

                    <Chip.Label>{FilterLabel[key as keyof EventFilters]}</Chip.Label>
                  </Chip>
                </MotiView>
              ))}
          </AnimatePresence>
        </ScrollView>
        <LinearGradient
          pointerEvents="none"
          colors={[backgroundColor, transparentBackground]}
          start={{ x: 0, y: 0.5 }}
          end={{ x: 1, y: 0.5 }}
          className="absolute bottom-0 left-0 top-0 z-10 w-4"
        />
        <LinearGradient
          pointerEvents="none"
          colors={[transparentBackground, backgroundColor]}
          start={{ x: 0, y: 0.5 }}
          end={{ x: 1, y: 0.5 }}
          className="absolute bottom-0 right-0 top-0 z-10 w-10"
        />
      </View>
    </View>
  );
};
