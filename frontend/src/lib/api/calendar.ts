import apiClient from "./client";
import type { Post } from "@/lib/constants";

export interface CalendarQueryParams {
  from?: string;
  to?: string;
}

export const calendarApi = {
  listEvents: (params?: CalendarQueryParams) =>
    apiClient.get<Post[]>("/calendar/events", { params }),
  reschedule: (postId: string, scheduledFor: string) =>
    apiClient.put<Post>(`/calendar/events/${postId}`, { scheduledFor }),
};
