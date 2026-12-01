import { TABLES as DEFAULT_TABLES } from '../constants';

export type StaffRole = 'kitchen' | 'owner';

export interface StaffPins {
  kitchenPin: string;
  ownerPin: string;
}

interface VerifiedTableSession {
  tableId: string;
  code: string;
}

const TABLES_KEY = 'lumiere_tables_v1';
const TABLE_CODES_KEY = 'lumiere_table_codes_v1';
const STAFF_PINS_KEY = 'lumiere_staff_pins_v1';
const VERIFIED_TABLE_SESSION_KEY = 'lumiere_verified_table_v1';
const QR_CUSTOMER_LOCK_KEY = 'lumiere_qr_customer_table_v1';
const STAFF_AUTH_SESSION_KEY = 'lumiere_staff_auth_v1';
export const SECURITY_CHANGE_EVENT = 'lumiere-security-change';

const DEFAULT_TABLE_CODES: Record<string, string> = {
  '1': '4821',
  '2': '7394',
  '3': '5168',
  '4': '9043',
  '5': '2675',
  '6': '8412',
  '7': '3957',
  '8': '6204',
  '9': '1783',
  '10': '5496',
  '11': '8031',
  '12': '3149',
};

const DEFAULT_STAFF_PINS: StaffPins = {
  kitchenPin: '2468',
  ownerPin: '8899',
};

function emitSecurityChange(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(SECURITY_CHANGE_EVENT));
  }
}

function safeParseJson<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function generateUniqueCode(usedCodes: Set<string>): string {
  for (let i = 0; i < 100; i++) {
    const candidate = String(Math.floor(1000 + Math.random() * 9000));
    if (!usedCodes.has(candidate)) {
      return candidate;
    }
  }
  return String(Math.floor(1000 + Math.random() * 9000));
}

export function getTables(): string[] {
  const stored = safeParseJson<string[] | null>(
    localStorage.getItem(TABLES_KEY),
    null
  );
  if (Array.isArray(stored) && stored.length > 0) {
    return stored;
  }
  localStorage.setItem(TABLES_KEY, JSON.stringify(DEFAULT_TABLES));
  return [...DEFAULT_TABLES];
}

export function getTableCodes(): Record<string, string> {
  const tables = getTables();
  const stored = safeParseJson<Record<string, string>>(
    localStorage.getItem(TABLE_CODES_KEY),
    {}
  );
  const nextCodes: Record<string, string> = { ...stored };
  const used = new Set<string>(Object.values(nextCodes));
  let changed = false;

  for (const tableId of tables) {
    if (!nextCodes[tableId]) {
      const preset = DEFAULT_TABLE_CODES[tableId];
      const code =
        preset && !used.has(preset) ? preset : generateUniqueCode(used);
      nextCodes[tableId] = code;
      used.add(code);
      changed = true;
    }
  }

  if (changed || !localStorage.getItem(TABLE_CODES_KEY)) {
    localStorage.setItem(TABLE_CODES_KEY, JSON.stringify(nextCodes));
  }

  return nextCodes;
}

export function addTable(): { tableId: string; code: string } {
  const tables = getTables();
  const numericIds = tables
    .map((t) => Number(t))
    .filter((n) => Number.isFinite(n));
  const nextNum = numericIds.length > 0 ? Math.max(...numericIds) + 1 : tables.length + 1;
  const tableId = String(nextNum);

  const codes = getTableCodes();
  const used = new Set<string>(Object.values(codes));
  const code = generateUniqueCode(used);

  const updatedTables = [...tables, tableId];
  const updatedCodes = { ...codes, [tableId]: code };

  localStorage.setItem(TABLES_KEY, JSON.stringify(updatedTables));
  localStorage.setItem(TABLE_CODES_KEY, JSON.stringify(updatedCodes));
  emitSecurityChange();

  return { tableId, code };
}

export function regenerateTableCode(tableId: string): string {
  const codes = getTableCodes();
  const used = new Set<string>(Object.values(codes));
  const newCode = generateUniqueCode(used);
  const updated = { ...codes, [tableId]: newCode };
  localStorage.setItem(TABLE_CODES_KEY, JSON.stringify(updated));
  emitSecurityChange();
  return newCode;
}

export function regenerateAllTableCodes(): Record<string, string> {
  const tables = getTables();
  const previous = getTableCodes();
  const used = new Set<string>(Object.values(previous));
  const updated: Record<string, string> = {};

  for (const tableId of tables) {
    const code = generateUniqueCode(used);
    updated[tableId] = code;
    used.add(code);
  }

  localStorage.setItem(TABLE_CODES_KEY, JSON.stringify(updated));
  emitSecurityChange();
  return updated;
}

export function verifyTableCode(tableId: string, enteredCode: string): boolean {
  const normalized = enteredCode.trim();
  if (!tableId || !normalized) return false;

  const expected = getTableCodes()[tableId];
  if (!expected || expected !== normalized) {
    return false;
  }

  const payload: VerifiedTableSession = { tableId, code: expected };
  sessionStorage.setItem(VERIFIED_TABLE_SESSION_KEY, JSON.stringify(payload));
  emitSecurityChange();
  return true;
}

export function isTableVerified(tableId: string | null): boolean {
  if (!tableId) return false;
  const verified = safeParseJson<VerifiedTableSession | null>(
    sessionStorage.getItem(VERIFIED_TABLE_SESSION_KEY),
    null
  );
  if (!verified || verified.tableId !== tableId) {
    return false;
  }
  const currentCode = getTableCodes()[tableId];
  return Boolean(currentCode && verified.code === currentCode);
}

export function clearTableVerification(): void {
  sessionStorage.removeItem(VERIFIED_TABLE_SESSION_KEY);
  emitSecurityChange();
}

export function setQrCustomerLock(tableId: string): void {
  if (!tableId) return;
  // Do not trap an authenticated staff/owner browser tab in customer QR lock
  if (getStaffRole()) return;
  if (sessionStorage.getItem(QR_CUSTOMER_LOCK_KEY) === tableId) return;
  sessionStorage.setItem(QR_CUSTOMER_LOCK_KEY, tableId);
  emitSecurityChange();
}

export function getQrCustomerLock(): string | null {
  return sessionStorage.getItem(QR_CUSTOMER_LOCK_KEY);
}

export function clearQrCustomerLock(): void {
  sessionStorage.removeItem(QR_CUSTOMER_LOCK_KEY);
  emitSecurityChange();
}

export function getStaffPins(): StaffPins {
  const stored = safeParseJson<Partial<StaffPins> | null>(
    localStorage.getItem(STAFF_PINS_KEY),
    null
  );
  const pins: StaffPins = {
    kitchenPin: stored?.kitchenPin?.trim() || DEFAULT_STAFF_PINS.kitchenPin,
    ownerPin: stored?.ownerPin?.trim() || DEFAULT_STAFF_PINS.ownerPin,
  };
  if (!stored) {
    localStorage.setItem(STAFF_PINS_KEY, JSON.stringify(pins));
  }
  return pins;
}

export function updateStaffPins(pins: StaffPins): void {
  const cleaned: StaffPins = {
    kitchenPin: pins.kitchenPin.trim(),
    ownerPin: pins.ownerPin.trim(),
  };
  localStorage.setItem(STAFF_PINS_KEY, JSON.stringify(cleaned));
  emitSecurityChange();
}

export function getStaffRole(): StaffRole | null {
  const raw = sessionStorage.getItem(STAFF_AUTH_SESSION_KEY);
  return raw === 'kitchen' || raw === 'owner' ? raw : null;
}

export function hasStaffAccess(requiredRole: StaffRole): boolean {
  const currentRole = getStaffRole();
  if (!currentRole) return false;
  if (requiredRole === 'kitchen') {
    return currentRole === 'kitchen' || currentRole === 'owner';
  }
  return currentRole === 'owner';
}

export function unlockStaffRole(requiredRole: StaffRole, enteredPin: string): boolean {
  const normalized = enteredPin.trim();
  if (!normalized) return false;

  const pins = getStaffPins();
  let grantedRole: StaffRole | null = null;

  if (normalized === pins.ownerPin) {
    grantedRole = 'owner';
  } else if (requiredRole === 'kitchen' && normalized === pins.kitchenPin) {
    grantedRole = 'kitchen';
  }

  if (!grantedRole) return false;

  sessionStorage.setItem(STAFF_AUTH_SESSION_KEY, grantedRole);
  sessionStorage.removeItem(QR_CUSTOMER_LOCK_KEY);
  emitSecurityChange();
  return true;
}

export function lockStaffRole(): void {
  sessionStorage.removeItem(STAFF_AUTH_SESSION_KEY);
  emitSecurityChange();
}
