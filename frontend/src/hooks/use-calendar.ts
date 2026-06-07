"use client";

import { useEffect, useState } from "react";

import { calendarApi, type CalendarQueryParams } from "@/lib/api/calendar";
import type { Post } from "@/lib/constants";

export function useCalendar(params?: CalendarQueryParams) {
  const [events, setEvents] = useState<Post[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    let isMounted = true;

    async function loadEvents() {
      setIsLoading(true);
      try {
        const response = await calendarApi.listEvents(params);
        if (isMounted) setEvents(response.data);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    void loadEvents();

    return () => {
      isMounted = false;
    };
  }, [params]);

  return { events, isLoading };
}
