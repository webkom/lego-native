import { useQueryClient } from '@tanstack/react-query';
import { useCallback, useEffect, useMemo } from 'react';

import { useEvent } from '@/lib/hooks/useEvent';
import { useUser } from '@/lib/hooks/useUser';
import {
  findUserActiveRegistration,
  getPendingRegistration,
  getTotalPenalties,
  isActiveRegistration,
} from '@/lib/registrationEligibility';
import { api } from '@/lib/services/api';
import { setupWebSocketServer } from '@/lib/services/websockets';
import { SocketEvent, SocketEventType } from '@/lib/types/websockets';
import { components } from '@/lib/types/schema';

type Registration = components['schemas']['RegistrationReadDetailed'];

/**
 * Handles event registration, unregistration, registration status and websockets
 * @param id Event ID to register/unregister for
 * @returns
 */
export const useEventAttendance = ({ id }: { id: string }) => {
  const { data: event, isLoading, isError } = useEvent(id);
  const queryClient = useQueryClient();
  const user = useUser();
  const signOffMutation = api.useMutation('delete', '/api/v1/events/{eventPk}/registrations/{id}/');

  const invalidateEventData = useCallback(async () => {
    const eventIdNum = Number(id);
    if (isNaN(eventIdNum)) return;
    await queryClient.invalidateQueries(
      api.queryOptions('get', '/api/v1/events/{id}/', {
        params: { path: { id: eventIdNum } },
      })
    );
  }, [id, queryClient]);

  const pools = event?.pools;
  const totalCapacity = useMemo(() => {
    if (!pools?.length) {
      return undefined;
    }

    return pools.reduce((sum, pool) => sum + (pool.capacity ?? 0), 0);
  }, [pools]);

  const attendees = useMemo(() => {
    if (!pools) return [];
    const poolList = pools as (components['schemas']['PoolRead'] & {
      registrations?: Registration[];
    })[];
    return poolList.flatMap(
      (pool) =>
        (pool.registrations ?? [])
          .filter(isActiveRegistration)
          .map((registration) => registration.user?.id?.toString())
          .filter(Boolean) as string[]
    );
  }, [pools]);

  const pendingRegistration = useMemo(() => getPendingRegistration(event), [event]);

  const userId = user?.id;
  const userRegistration = useMemo(
    () => findUserActiveRegistration(event, userId),
    [event, userId]
  );

  const isUserSignedUp = !!userRegistration;

  // Poll until backend Celery worker settles any PENDING_* registration state
  useEffect(() => {
    const status = pendingRegistration?.status;
    if (status !== 'PENDING_REGISTER' && status !== 'PENDING_UNREGISTER') {
      return;
    }

    const timer = setTimeout(() => {
      void invalidateEventData();
    }, 400);

    return () => clearTimeout(timer);
  }, [pendingRegistration, invalidateEventData]);

  const totalCurrentPenalties = useMemo(() => getTotalPenalties(user), [user]);

  // Set up and handle websocket client
  useEffect(() => {
    let isMounted = true;
    let ws: WebSocket | null = null;

    const callback = (message: SocketEvent) => {
      const targetEventId = event?.id?.toString();
      const messageEventId = message.meta?.eventId?.toString();

      if (
        (message.type === SocketEventType.RegistrationSuccess ||
          message.type === SocketEventType.UnregistrationSuccess) &&
        messageEventId === targetEventId
      ) {
        void invalidateEventData();
      }
    };

    const initializeWebSocket = async () => {
      const socket = await setupWebSocketServer(callback);
      if (!isMounted) {
        socket?.close();
        return;
      }
      ws = socket;
    };

    initializeWebSocket();

    return () => {
      isMounted = false;
      ws?.close();
    };
  }, [event?.id, invalidateEventData]);

  const signUp = api.useMutation('post', '/api/v1/events/{eventPk}/registrations/', {
    onSuccess: async () => {
      await invalidateEventData();
      setTimeout(() => {
        void invalidateEventData();
      }, 500);
    },
  });

  const signOffAsync = async () => {
    // Get the user's registration ID for this event
    const registrationId = userRegistration?.id;
    if (!registrationId) {
      throw new Error('User is not registered for this event');
    }

    await signOffMutation.mutateAsync({
      params: { path: { eventPk: id, id: registrationId } },
    });

    await invalidateEventData();
    setTimeout(() => {
      void invalidateEventData();
    }, 500);
  };

  return {
    signUp,
    signOffAsync,
    totalCapacity,
    isUserSignedUp,
    userRegistration,
    isLoading,
    isError,
    attendees,
    totalCurrentPenalties,
  };
};
