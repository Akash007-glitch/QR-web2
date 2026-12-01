import { useState, useEffect, useCallback } from 'react';
import {
  StaffPins,
  StaffRole,
  SECURITY_CHANGE_EVENT,
  addTable,
  clearQrCustomerLock,
  clearTableVerification,
  getQrCustomerLock,
  getStaffPins,
  getStaffRole,
  getTableCodes,
  getTables,
  hasStaffAccess,
  isTableVerified,
  lockStaffRole,
  regenerateAllTableCodes,
  regenerateTableCode,
  setQrCustomerLock,
  unlockStaffRole,
  updateStaffPins,
  verifyTableCode,
} from '../services/tableSecurity';

export const useTableSecurity = () => {
  const [tables, setTables] = useState<string[]>(() => getTables());
  const [tableCodes, setTableCodes] = useState<Record<string, string>>(() =>
    getTableCodes()
  );
  const [staffPins, setStaffPins] = useState<StaffPins>(() => getStaffPins());
  const [staffRole, setStaffRole] = useState<StaffRole | null>(() => getStaffRole());
  const [qrLockedTable, setQrLockedTable] = useState<string | null>(() =>
    getQrCustomerLock()
  );
  const [, setVersion] = useState(0);

  const syncFromStorage = useCallback(() => {
    const nextTables = getTables();
    setTables((prev) =>
      prev.length === nextTables.length && prev.every((t, i) => t === nextTables[i])
        ? prev
        : nextTables
    );
    setTableCodes(getTableCodes());
    setStaffPins(getStaffPins());
    setStaffRole(getStaffRole());
    setQrLockedTable(getQrCustomerLock());
    setVersion((v) => v + 1);
  }, []);

  useEffect(() => {
    window.addEventListener('storage', syncFromStorage);
    window.addEventListener(SECURITY_CHANGE_EVENT, syncFromStorage);
    return () => {
      window.removeEventListener('storage', syncFromStorage);
      window.removeEventListener(SECURITY_CHANGE_EVENT, syncFromStorage);
    };
  }, [syncFromStorage]);

  return {
    tables,
    tableCodes,
    staffPins,
    staffRole,
    qrLockedTable,
    addTable,
    regenerateTableCode,
    regenerateAllTableCodes,
    verifyTableCode,
    isTableVerified,
    clearTableVerification,
    setQrCustomerLock,
    clearQrCustomerLock,
    updateStaffPins,
    hasStaffAccess,
    unlockStaffRole,
    lockStaffRole,
  };
};
