"use client";

import { startTransition, useEffect, useMemo, useState } from "react";
import type { StorefrontEventRecord, StorefrontEventType } from "@/types/checkout";
import {
  clearEventHistory,
  getEventHistory,
  subscribeToEventHistory,
} from "@/lib/cart-events";
import { EVENT_HISTORY_STORAGE_KEY } from "@/lib/storage";
import { formatShortId } from "@/lib/format";
import {
  ActivityIcon,
  ChevronDownIcon,
  TrashIcon,
} from "@/components/Icons";

type EventFilter = "all" | "checkout" | "cart";

const CHECKOUT_EVENTS = new Set<StorefrontEventType>([
  "checkout_started",
  "checkout_updated",
  "checkout_abandoned",
  "checkout_completed",
]);

function getEventBadgeClasses(eventType: StorefrontEventType): string {
  switch (eventType) {
    case "checkout_completed":
      return "border-accent/25 bg-accent text-white";
    case "checkout_abandoned":
      return "border-amber-300 bg-amber-50 text-amber-900";
    case "checkout_started":
      return "border-foreground/20 bg-foreground text-white";
    case "checkout_updated":
      return "border-border bg-surface text-foreground";
    default:
      return "border-border bg-white text-muted";
  }
}

function formatEventTime(isoString: string): string {
  try {
    const date = new Date(isoString);
    return date.toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    });
  } catch {
    return isoString;
  }
}

interface EventHistoryPanelProps {
  defaultOpen?: boolean;
  defaultFilter?: EventFilter;
}

export function EventHistoryPanel({
  defaultOpen = true,
  defaultFilter = "all",
}: EventHistoryPanelProps) {
  const [events, setEvents] = useState<StorefrontEventRecord[]>([]);
  const [isHydrated, setIsHydrated] = useState(false);
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const [filter, setFilter] = useState<EventFilter>(defaultFilter);
  const [expandedEventId, setExpandedEventId] = useState<string | null>(null);

  useEffect(() => {
    startTransition(() => {
      setEvents(getEventHistory());
      setIsHydrated(true);
    });

    const unsubscribe = subscribeToEventHistory((nextEvents) => {
      startTransition(() => {
        setEvents(nextEvents);
      });
    });

    const handleStorage = (event: StorageEvent) => {
      if (event.key === EVENT_HISTORY_STORAGE_KEY) {
        startTransition(() => {
          setEvents(getEventHistory());
        });
      }
    };

    window.addEventListener("storage", handleStorage);
    return () => {
      unsubscribe();
      window.removeEventListener("storage", handleStorage);
    };
  }, []);

  const filteredEvents = useMemo(() => {
    if (filter === "checkout") {
      return events.filter((item) => CHECKOUT_EVENTS.has(item.eventType));
    }
    if (filter === "cart") {
      return events.filter((item) => !CHECKOUT_EVENTS.has(item.eventType));
    }
    return events;
  }, [events, filter]);

  const checkoutCount = useMemo(
    () => events.filter((item) => CHECKOUT_EVENTS.has(item.eventType)).length,
    [events]
  );

  return (
    <section
      aria-label="Developer event history"
      className="mt-12 overflow-hidden rounded-2xl border border-border bg-white"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-surface-subtle px-5 py-4 sm:px-6">
        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          className="flex items-center gap-3 text-left"
          aria-expanded={isOpen}
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-full border border-border bg-white text-foreground">
            <ActivityIcon className="h-4 w-4" />
          </span>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-semibold text-foreground">
                Event History Inspector
              </h2>
              <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-foreground px-1.5 font-mono text-[10px] font-medium tabular-nums text-white">
                {isHydrated ? events.length : 0}
              </span>
            </div>
            <p className="text-xs text-muted">
              Local simulation log prepared for future Recoverly API ingestion (Phase 3)
            </p>
          </div>
          <ChevronDownIcon
            className={`ml-1 h-4 w-4 text-muted transition-transform duration-200 ${
              isOpen ? "rotate-180" : ""
            }`}
          />
        </button>

        {isOpen && (
          <div className="flex flex-wrap items-center gap-2">
            <div
              className="inline-flex rounded-full border border-border bg-white p-0.5"
              role="tablist"
              aria-label="Filter recorded events"
            >
              {(
                [
                  { id: "all", label: `All (${isHydrated ? events.length : 0})` },
                  { id: "checkout", label: `Checkout (${isHydrated ? checkoutCount : 0})` },
                  {
                    id: "cart",
                    label: `Cart (${isHydrated ? events.length - checkoutCount : 0})`,
                  },
                ] as { id: EventFilter; label: string }[]
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={filter === tab.id}
                  onClick={() => setFilter(tab.id)}
                  className={`rounded-full px-3 py-1 text-[11px] font-medium transition-colors ${
                    filter === tab.id
                      ? "bg-foreground text-white"
                      : "text-muted hover:text-foreground"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {events.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setExpandedEventId(null);
                  clearEventHistory();
                }}
                className="inline-flex h-8 items-center gap-1.5 rounded-full border border-border bg-white px-3 text-[11px] font-medium text-muted transition-colors hover:border-foreground hover:text-foreground"
              >
                <TrashIcon className="h-3.5 w-3.5" />
                <span>Clear</span>
              </button>
            )}
          </div>
        )}
      </div>

      {isOpen && (
        <div className="overflow-x-auto">
          {!isHydrated ? (
            <div className="space-y-2 p-6">
              <div className="h-8 animate-pulse rounded bg-surface" />
              <div className="h-8 animate-pulse rounded bg-surface" />
            </div>
          ) : filteredEvents.length === 0 ? (
            <div className="px-6 py-10 text-center">
              <p className="text-sm font-medium text-foreground">
                No {filter === "all" ? "" : `${filter} `}events recorded yet
              </p>
              <p className="mt-1 text-xs text-muted">
                Add items, edit checkout details, mark abandonment, or complete a
                simulated order to populate this log.
              </p>
            </div>
          ) : (
            <table className="w-full min-w-[720px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-border bg-white text-[10px] font-semibold uppercase tracking-[0.12em] text-muted">
                  <th className="px-5 py-3">Event</th>
                  <th className="px-4 py-3">Timestamp</th>
                  <th className="px-4 py-3">Cart ID</th>
                  <th className="px-4 py-3">Checkout ID</th>
                  <th className="px-4 py-3">Customer Email</th>
                  <th className="px-5 py-3 text-right">Payload</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredEvents.map((event) => {
                  const isExpanded = expandedEventId === event.eventId;
                  return (
                    <EventRow
                      key={event.eventId}
                      event={event}
                      isExpanded={isExpanded}
                      onToggle={() =>
                        setExpandedEventId(isExpanded ? null : event.eventId)
                      }
                    />
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      )}
    </section>
  );
}

function EventRow({
  event,
  isExpanded,
  onToggle,
}: {
  event: StorefrontEventRecord;
  isExpanded: boolean;
  onToggle: () => void;
}) {
  return (
    <>
      <tr
        onClick={onToggle}
        className="cursor-pointer transition-colors hover:bg-surface-subtle"
      >
        <td className="px-5 py-3.5 whitespace-nowrap">
          <span
            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-medium ${getEventBadgeClasses(
              event.eventType
            )}`}
          >
            {event.eventType}
          </span>
        </td>
        <td className="px-4 py-3.5 font-mono text-[11px] whitespace-nowrap text-muted">
          {formatEventTime(event.occurredAt)}
        </td>
        <td
          className="px-4 py-3.5 font-mono text-[11px] whitespace-nowrap text-foreground"
          title={event.cartId}
        >
          {formatShortId(event.cartId, 14)}
        </td>
        <td
          className="px-4 py-3.5 font-mono text-[11px] whitespace-nowrap text-foreground"
          title={event.checkoutId ?? ""}
        >
          {event.checkoutId ? formatShortId(event.checkoutId, 14) : "—"}
        </td>
        <td className="px-4 py-3.5 whitespace-nowrap text-foreground">
          {event.customerEmail || <span className="text-muted">—</span>}
        </td>
        <td className="px-5 py-3.5 text-right whitespace-nowrap">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggle();
            }}
            className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium text-muted transition-colors hover:bg-surface hover:text-foreground"
          >
            <span>{isExpanded ? "Hide" : "JSON"}</span>
            <ChevronDownIcon
              className={`h-3 w-3 transition-transform ${
                isExpanded ? "rotate-180" : ""
              }`}
            />
          </button>
        </td>
      </tr>
      {isExpanded && (
        <tr className="bg-surface-subtle">
          <td colSpan={6} className="px-5 py-4">
            <pre className="max-h-72 overflow-auto rounded-xl border border-border bg-white p-4 font-mono text-[11px] leading-relaxed text-foreground">
              {JSON.stringify(event, null, 2)}
            </pre>
          </td>
        </tr>
      )}
    </>
  );
}
