import { atom } from 'jotai';

export type EventFilters = {
  show_earlier: boolean;
  company_presentation: boolean;
  course: boolean;
  social: boolean;
  other: boolean;
};

type thing = keyof EventFilters;

export const eventFilterAtom = atom<EventFilters>({
  show_earlier: false,
  company_presentation: true,
  course: true,
  social: true,
  other: true,
});
