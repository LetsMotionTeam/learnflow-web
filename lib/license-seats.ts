import { createHash, randomUUID } from "crypto";
import { existsSync, mkdirSync, readFileSync, renameSync, unlinkSync, writeFileSync } from "fs";
import path from "path";

export const SEAT_LIMIT = 2;

type Seat = {
  id: string;
  keyHash: string;
  deviceId: string;
  label: string;
  activatedAt: number;
  lastSeenAt: number;
};

export type SeatView = {
  id: string;
  label: string;
  activatedAt: number;
  current: boolean;
};

let chain: Promise<void> = Promise.resolve();

export function hashLicenseKey(key: string): string {
  return createHash("sha256").update(key.trim()).digest("hex");
}

export function claimSeat(keyHash: string, deviceId: string, label: string): Promise<{ ok: boolean; seats: SeatView[] }> {
  return exclusive(() => {
    const seats = readAll();
    const now = Date.now();
    const clean = cleanLabel(label);
    const mine = seats.filter((seat) => seat.keyHash === keyHash);
    const existing = mine.find((seat) => seat.deviceId === deviceId);
    if (existing) {
      existing.label = clean;
      existing.lastSeenAt = now;
      writeAll(seats);
      return { ok: true, seats: views(mine, deviceId) };
    }
    if (mine.length >= SEAT_LIMIT) return { ok: false, seats: views(mine, deviceId) };
    const seat: Seat = { id: randomUUID(), keyHash, deviceId, label: clean, activatedAt: now, lastSeenAt: now };
    seats.push(seat);
    writeAll(seats);
    return { ok: true, seats: views([...mine, seat], deviceId) };
  });
}

export function releaseDevice(keyHash: string, deviceId: string): Promise<void> {
  return exclusive(() => {
    writeAll(readAll().filter((seat) => seat.keyHash !== keyHash || seat.deviceId !== deviceId));
  });
}

export function releaseSeat(keyHash: string, seatId: string): Promise<{ ok: boolean; seats: SeatView[] }> {
  return exclusive(() => {
    const seats = readAll();
    const target = seats.find((seat) => seat.id === seatId && seat.keyHash === keyHash);
    if (!target) return { ok: false, seats: views(seats.filter((seat) => seat.keyHash === keyHash), "") };
    const next = seats.filter((seat) => seat.id !== seatId);
    writeAll(next);
    return { ok: true, seats: views(next.filter((seat) => seat.keyHash === keyHash), "") };
  });
}

export function releaseAll(keyHash: string): Promise<void> {
  return exclusive(() => {
    writeAll(readAll().filter((seat) => seat.keyHash !== keyHash));
  });
}

function exclusive<T>(work: () => T): Promise<T> {
  const run = chain.then(work);
  chain = run.then(() => undefined, () => undefined);
  return run;
}

function views(seats: Seat[], deviceId: string): SeatView[] {
  return seats.map((seat) => ({
    id: seat.id,
    label: seat.label,
    activatedAt: seat.activatedAt,
    current: seat.deviceId === deviceId,
  }));
}

function cleanLabel(label: string): string {
  const text = label.replace(/[\u0000-\u001f]/g, " ").replace(/\s+/g, " ").trim();
  return (text || "This system").slice(0, 60);
}

function seatFile(): string {
  if (process.env.LICENSE_SEAT_FILE) return process.env.LICENSE_SEAT_FILE;
  if (process.env.NODE_ENV === "production") return "/data/license-seats.json";
  return path.join(process.cwd(), ".data", "license-seats.json");
}

function readAll(): Seat[] {
  try {
    const parsed = JSON.parse(readFileSync(seatFile(), "utf8")) as { seats?: Seat[] };
    return Array.isArray(parsed.seats) ? parsed.seats.filter(isSeat) : [];
  } catch {
    return [];
  }
}

function writeAll(seats: Seat[]) {
  const file = seatFile();
  const dir = path.dirname(file);
  if (!existsSync(dir)) {
    if (process.env.NODE_ENV === "production") throw new Error("seat store unavailable");
    mkdirSync(dir, { recursive: true });
  }
  const tmp = `${file}.${process.pid}.tmp`;
  writeFileSync(tmp, JSON.stringify({ seats }));
  try {
    renameSync(tmp, file);
  } catch {
    try { unlinkSync(file); } catch { /* the first write has no file yet */ }
    renameSync(tmp, file);
  }
}

function isSeat(value: Seat): boolean {
  return Boolean(value && typeof value.id === "string" && typeof value.keyHash === "string" && typeof value.deviceId === "string");
}
