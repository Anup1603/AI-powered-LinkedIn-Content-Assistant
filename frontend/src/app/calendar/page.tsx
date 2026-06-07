"use client";

import { useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import timeGridPlugin from "@fullcalendar/timegrid";
import listPlugin from "@fullcalendar/list";
import interactionPlugin from "@fullcalendar/interaction";
import type { EventInput } from "@fullcalendar/core";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Filter,
  Plus,
  GripVertical,
} from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { STATUS_CONFIG, FORMAT_LABELS } from "@/lib/constants";
import type { PostFormat, PostStatus } from "@/lib/constants";

const STATUS_FILTERS: PostStatus[] = ["DRAFT", "SCHEDULED", "PUBLISHED", "FAILED"];

function mondayOfCurrentWeek() {
  const date = new Date();
  const day = date.getDay();
  const diff = date.getDate() - day + (day === 0 ? -6 : 1);
  date.setDate(diff);
  date.setHours(0, 0, 0, 0);
  return date;
}

function scheduledDate(dayOffset: number, hour: number, minute = 0) {
  const date = mondayOfCurrentWeek();
  date.setDate(date.getDate() + dayOffset);
  date.setHours(hour, minute, 0, 0);
  return date;
}

const INITIAL_EVENTS: EventInput[] = [
  {
    id: "e1",
    title: "Why AI will not replace developers",
    start: scheduledDate(1, 9, 30),
    end: scheduledDate(1, 10, 15),
    extendedProps: {
      format: "THOUGHT_LEADERSHIP" satisfies PostFormat,
      status: "DRAFT" satisfies PostStatus,
    },
  },
  {
    id: "e2",
    title: "AI tools for LinkedIn creators",
    start: scheduledDate(3, 8),
    end: scheduledDate(3, 8, 45),
    extendedProps: {
      format: "EDUCATIONAL" satisfies PostFormat,
      status: "SCHEDULED" satisfies PostStatus,
    },
  },
  {
    id: "e3",
    title: "Building in public - week 12",
    start: scheduledDate(4, 10),
    end: scheduledDate(4, 10, 45),
    extendedProps: {
      format: "STORYTELLING" satisfies PostFormat,
      status: "PUBLISHED" satisfies PostStatus,
    },
  },
  {
    id: "e4",
    title: "Hiring: Senior frontend developer",
    start: scheduledDate(0, 11),
    end: scheduledDate(0, 11, 45),
    extendedProps: {
      format: "HIRING" satisfies PostFormat,
      status: "SCHEDULED" satisfies PostStatus,
    },
  },
];

type CalendarView = "dayGridMonth" | "timeGridWeek" | "listWeek";

export default function CalendarPage() {
  const router = useRouter();
  const calendarRef = useRef<FullCalendar | null>(null);
  const [view, setView] = useState<CalendarView>("timeGridWeek");
  const [title, setTitle] = useState("");
  const [events, setEvents] = useState<EventInput[]>(INITIAL_EVENTS);
  const [activeFilters, setActiveFilters] = useState<PostStatus[]>([]);

  const filteredEvents = useMemo(() => {
    if (activeFilters.length === 0) return events;

    return events.filter((event) =>
      activeFilters.includes(event.extendedProps?.status as PostStatus)
    );
  }, [activeFilters, events]);

  const changeView = (nextView: CalendarView) => {
    setView(nextView);
    calendarRef.current?.getApi().changeView(nextView);
  };

  const moveCalendar = (direction: "prev" | "next" | "today") => {
    const api = calendarRef.current?.getApi();
    if (!api) return;

    if (direction === "prev") api.prev();
    if (direction === "next") api.next();
    if (direction === "today") api.today();
  };

  const toggleFilter = (status: PostStatus) => {
    setActiveFilters((previous) =>
      previous.includes(status)
        ? previous.filter((item) => item !== status)
        : [...previous, status]
    );
  };

  return (
    <div className="p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
            <CalendarDays className="h-6 w-6 text-primary" />
            Content Calendar
          </h1>
          <p className="text-sm text-muted-foreground">
            Plan, filter, and reschedule LinkedIn content
          </p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <Tabs value={view} onValueChange={(value) => changeView(value as CalendarView)}>
            <TabsList className="h-8 bg-card border border-border/50">
              <TabsTrigger value="dayGridMonth" className="h-6 px-3 text-xs">
                Month
              </TabsTrigger>
              <TabsTrigger value="timeGridWeek" className="h-6 px-3 text-xs">
                Week
              </TabsTrigger>
              <TabsTrigger value="listWeek" className="h-6 px-3 text-xs">
                List
              </TabsTrigger>
            </TabsList>
          </Tabs>
          <Button size="sm" className="h-8 gradient-primary text-white border-0">
            <Plus className="mr-1.5 h-3.5 w-3.5" />
            Schedule Post
          </Button>
        </div>
      </div>

      <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={() => moveCalendar("prev")}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <h2 className="min-w-[220px] text-center text-base font-semibold">
            {title || "This week"}
          </h2>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={() => moveCalendar("next")}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="ml-2 text-xs"
            onClick={() => moveCalendar("today")}
          >
            Today
          </Button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Filter className="h-3.5 w-3.5 text-muted-foreground" />
          {STATUS_FILTERS.map((status) => {
            const config = STATUS_CONFIG[status];
            const isActive = activeFilters.includes(status);

            return (
              <Button
                key={status}
                variant="outline"
                size="sm"
                className={`h-7 gap-1.5 px-2.5 text-[10px] ${
                  isActive ? `${config.color} border-transparent` : "border-border/50"
                }`}
                onClick={() => toggleFilter(status)}
              >
                <span className={`h-1.5 w-1.5 rounded-full ${config.dotColor}`} />
                {config.label}
              </Button>
            );
          })}
        </div>
      </div>

      <Card className="border-border/50 bg-card/80 backdrop-blur-sm">
        <CardContent className="p-3 sm:p-4">
          <FullCalendar
            ref={calendarRef}
            plugins={[dayGridPlugin, timeGridPlugin, listPlugin, interactionPlugin]}
            initialView="timeGridWeek"
            headerToolbar={false}
            events={filteredEvents}
            editable
            selectable
            nowIndicator
            height="auto"
            slotMinTime="06:00:00"
            slotMaxTime="20:00:00"
            allDaySlot={false}
            datesSet={(info) => setTitle(info.view.title)}
            eventClick={(info) => router.push(`/editor/${info.event.id}`)}
            eventDrop={(info) => {
              setEvents((previous) =>
                previous.map((event) =>
                  event.id === info.event.id
                    ? { ...event, start: info.event.start ?? event.start, end: info.event.end ?? event.end }
                    : event
                )
              );
            }}
            eventContent={(info) => {
              const status = info.event.extendedProps.status as PostStatus;
              const format = info.event.extendedProps.format as PostFormat;
              const statusConfig = STATUS_CONFIG[status];

              return (
                <div className="min-w-0 space-y-1 p-1">
                  <div className="flex min-w-0 items-center gap-1.5">
                    <GripVertical className="h-3 w-3 shrink-0 opacity-60" />
                    <span className="truncate text-[11px] font-semibold">
                      {info.event.title}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-1">
                    <Badge variant="secondary" className="h-4 px-1 text-[9px]">
                      {FORMAT_LABELS[format]}
                    </Badge>
                    <span className={`rounded px-1 text-[9px] ${statusConfig.color}`}>
                      {statusConfig.label}
                    </span>
                  </div>
                </div>
              );
            }}
          />
        </CardContent>
      </Card>
    </div>
  );
}
