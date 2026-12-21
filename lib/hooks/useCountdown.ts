import { useState, useEffect } from 'react';

export interface Countdown {
  isExpired: boolean;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  formatted: string;
}

const DEFAULT_STATE: Countdown = {
  isExpired: true,
  days: 0,
  hours: 0,
  minutes: 0,
  seconds: 0,
  formatted: '',
};

function calculateCountdown(endDate?: string | null): Countdown {
  if (!endDate) {
    return DEFAULT_STATE;
  }

  const target = new Date(endDate).getTime();
  const now = Date.now();
  const diff = target - now;

  if (diff <= 0) {
    return DEFAULT_STATE;
  }

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);

  let formatted = '';
  if (days > 0) {
    formatted = `${days} dager ${hours} timer`;
  } else if (hours > 0) {
    formatted = `${hours}t ${minutes}m ${seconds}s`;
  } else {
    formatted = `${minutes}m ${seconds}s`;
  }

  return {
    isExpired: false,
    days,
    hours,
    minutes,
    seconds,
    formatted,
  };
}

export function useCountdown(endDate?: string | null): Countdown {
  const [, setTick] = useState(0);

  useEffect(() => {
    if (!endDate) {
      return;
    }

    const target = new Date(endDate).getTime();
    if (target <= Date.now()) {
      return;
    }

    const interval = setInterval(() => {
      setTick((prev) => prev + 1);
      if (new Date(endDate).getTime() <= Date.now()) {
        clearInterval(interval);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [endDate]);

  return calculateCountdown(endDate);
}
