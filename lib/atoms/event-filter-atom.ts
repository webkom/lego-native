import { atom } from 'jotai';

export type EventFilters = {
  show_earlier: boolean;
  company_presentation: boolean;
  course: boolean;
  social: boolean;
  other: boolean;
};

export const eventFilterAtom = atom<EventFilters>({
  show_earlier: false,
  company_presentation: false,
  course: false,
  social: false,
  other: false,
});
