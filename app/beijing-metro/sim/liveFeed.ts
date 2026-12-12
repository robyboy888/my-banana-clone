import bundledData from '../data/beijing_subway.json';
import type { BeijingSubwayDataset, MetroLine } from '../types/metro';

export interface LiveFeedStatus {
  mode: 'live-sync' | 'cached-snapshot';
  lastSyncIso: string;
  beijingTimeStr: string;
  isRushHour: boolean;
  isOperatingHours: boolean;
  networkNote: string;
}

export function getBundledDataset(): BeijingSubwayDataset {
  return bundledData as unknown as BeijingSubwayDataset;
}

/**
 * Computes current Beijing Time (UTC+8) details.
 */
export function getBeijingClockInfo(offsetHours = 0): {
  hours: number;
  minutes: number;
  seconds: number;
  secOfDay: number;
  formatted: string;
  isRushHour: boolean;
  isOperatingHours: boolean;
} {
  const now = new Date();
  const utcMs = now.getTime() + now.getTimezoneOffset() * 60000;
  const bj = new Date(utcMs + (8 + offsetHours) * 3600000);
  const hours = bj.getHours();
  const minutes = bj.getMinutes();
  const seconds = bj.getSeconds();
  const secOfDay = hours * 3600 + minutes * 60 + seconds;

  const pad = (v: number) => String(v).padStart(2, '0');
  const formatted = `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
  const isRushHour =
    (hours >= 7 && hours < 9) ||
    (hours === 9 && minutes <= 30) ||
    (hours >= 17 && hours < 19) ||
    (hours === 19 && minutes <= 30);
  const isOperatingHours = hours >= 5 && (hours < 23 || (hours === 23 && minutes <= 45));

  return { hours, minutes, seconds, secOfDay, formatted, isRushHour, isOperatingHours };
}

/**
 * Attempts to fetch fresh operational status & first/last train timetables from the
 * live Amap Beijing Subway feed via the Vite proxy `/api/beijing-subway`.
 * Merges updated station open/close (`su`) and timetable entries into the dataset.
 */
export async function syncLiveBeijingFeed(
  baseDataset: BeijingSubwayDataset
): Promise<{ dataset: BeijingSubwayDataset; syncedLive: boolean; fetchedAt: string }> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    const res = await fetch('/api/beijing-subway', { signal: controller.signal });
    clearTimeout(timer);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const payload = await res.json();
    const drwLines: Array<{ ls: string; st: Array<{ si: string; su: string }> }> = payload?.drw?.l ?? [];
    const infoLines: Array<{ st: Array<{ si: string; d: Array<{ ls: string; n: string; ft: string; lt: string }> }> }> =
      payload?.info?.l ?? [];

    const openMap = new Map<string, boolean>();
    for (const l of drwLines) {
      for (const st of l.st ?? []) {
        openMap.set(st.si, st.su === '1');
      }
    }

    const siNameMap = new Map<string, string>();
    for (const l of baseDataset.lines) {
      for (const st of l.stations) {
        siNameMap.set(st.id, st.name);
      }
    }

    const schedMap = new Map<string, Array<{ ls: string; n: string; ft: string; lt: string }>>();
    for (const il of infoLines) {
      for (const st of il.st ?? []) {
        schedMap.set(st.si, st.d ?? []);
      }
    }

    const updatedLines: MetroLine[] = baseDataset.lines.map((line) => ({
      ...line,
      stations: line.stations.map((st) => {
        const isOpen = openMap.has(st.id) ? openMap.get(st.id)! : st.isOpen;
        const dirsRaw = schedMap.get(st.id);
        const timetables = dirsRaw
          ? dirsRaw
              .filter((d) => d.ls === line.id && d.ft !== '--:--')
              .map((d) => ({
                toward: siNameMap.get(d.n) ?? st.name,
                firstTrain: d.ft,
                lastTrain: d.lt,
              }))
          : st.timetables;
        return { ...st, isOpen, timetables: timetables.length > 0 ? timetables : st.timetables };
      }),
    }));

    return {
      dataset: {
        ...baseDataset,
        lines: updatedLines,
        generatedAt: payload.fetchedAt ?? new Date().toISOString(),
      },
      syncedLive: true,
      fetchedAt: payload.fetchedAt ?? new Date().toISOString(),
    };
  } catch {
    return {
      dataset: baseDataset,
      syncedLive: false,
      fetchedAt: baseDataset.generatedAt,
    };
  }
}
