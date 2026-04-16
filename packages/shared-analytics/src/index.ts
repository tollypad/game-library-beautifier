import type { AppId } from "@top10/shared-types";

export interface AnalyticsEvent {
  appId: AppId;
  eventName: string;
  timestamp: number;
  properties?: Record<string, string | number | boolean>;
}

export class LocalAnalyticsBuffer {
  private readonly events: AnalyticsEvent[] = [];

  track(event: AnalyticsEvent): void {
    this.events.push(event);
  }

  readAll(): AnalyticsEvent[] {
    return [...this.events];
  }

  clear(): void {
    this.events.length = 0;
  }
}
