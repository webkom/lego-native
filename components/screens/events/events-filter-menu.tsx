import Icon from '@/components/icon';
import { eventFilterAtom } from '@/lib/atoms/event-filter-atom';
import { EventTypeConfig } from '@/lib/types/eventColors';
import { Button, Menu, useThemeColor } from 'heroui-native';
import { useAtom } from 'jotai';
import { View } from 'react-native';

export const EventsFilterMenu = () => {
  const iconColor = useThemeColor('accent-soft-foreground');
  const [selectedFilters, setSelectedFilters] = useAtom(eventFilterAtom);

  return (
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
  );
};
