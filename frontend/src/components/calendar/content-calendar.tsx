"use client";

import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import timeGridPlugin from "@fullcalendar/timegrid";
import interactionPlugin from "@fullcalendar/interaction";
import { STATUS_EVENT_CLASS } from "@/lib/constants";
import type { Post } from "@/lib/constants";

interface ContentCalendarProps {
  posts: Post[];
  initialView?: "dayGridMonth" | "timeGridWeek";
  onEventClick?: (id: string) => void;
}

// Loaded via next/dynamic({ ssr: false }) from the calendar page — FullCalendar
// touches the DOM on mount, so it must not be server-rendered.
export default function ContentCalendar({
  posts,
  initialView = "dayGridMonth",
  onEventClick,
}: ContentCalendarProps) {
  const events = posts
    .filter((post) => post.scheduledFor || post.publishedAt)
    .map((post) => ({
      id: post.id,
      title: post.title || "Untitled Post",
      start: (post.scheduledFor || post.publishedAt) as string,
      classNames: [STATUS_EVENT_CLASS[post.status]],
    }));

  return (
    <div className="rounded-xl border border-border/50 bg-card/80 p-3 sm:p-4">
      <FullCalendar
        plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
        initialView={initialView}
        headerToolbar={{
          left: "prev,next today",
          center: "title",
          right: "",
        }}
        events={events}
        height="auto"
        firstDay={1}
        dayMaxEvents={3}
        nowIndicator
        eventClick={(info) => {
          info.jsEvent.preventDefault();
          onEventClick?.(info.event.id);
        }}
      />
    </div>
  );
}
