import Icon from '@/components/icon';
import type { MenuKey } from 'heroui-native';
import { Button, Menu, useThemeColor } from 'heroui-native';
import { useState } from 'react';

export const EventsFilterMenu = () => {
  const [selectedFilters, setSelectedFilters] = useState<Set<MenuKey>>(() => new Set());
  const iconColor = useThemeColor('accent-soft-foreground');

  return (
    <Menu presentation="bottom-sheet">
      <Menu.Trigger asChild>
        <Button variant="secondary" size="sm">
          <Icon name="SlidersHorizontal" size={15} color={iconColor} />
          <Button.Label>Filter</Button.Label>
        </Button>
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Overlay />
        <Menu.Content presentation="bottom-sheet">
          <Menu.Label>Filtere</Menu.Label>
          <Menu.Group
            selectionMode="multiple"
            selectedKeys={selectedFilters}
            onSelectionChange={setSelectedFilters}
            shouldCloseOnSelect={false}>
            <Menu.Item id="show-earlier">
              <Menu.ItemIndicator />
              <Menu.ItemTitle>Vis tidligere arrangementer</Menu.ItemTitle>
            </Menu.Item>
            <Menu.Item id="bedpres">
              <Menu.ItemIndicator />
              <Menu.ItemTitle>Bedpres</Menu.ItemTitle>
            </Menu.Item>
            <Menu.Item id="kurs">
              <Menu.ItemIndicator />
              <Menu.ItemTitle>Kurs</Menu.ItemTitle>
            </Menu.Item>
            <Menu.Item id="sosialt">
              <Menu.ItemIndicator />
              <Menu.ItemTitle>Sosialt</Menu.ItemTitle>
            </Menu.Item>
            <Menu.Item id="annet">
              <Menu.ItemIndicator />
              <Menu.ItemTitle>Annet</Menu.ItemTitle>
            </Menu.Item>
          </Menu.Group>
        </Menu.Content>
      </Menu.Portal>
    </Menu>
  );
};
