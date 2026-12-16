import type { Role, TableName } from "./types";

/**
 * Who may add and edit what. The demo enforces this in the browser;
 * the real database enforces the same rules (supabase/migrations/0002_team.sql).
 */
const managerOnly: TableName[] = ["meetings", "notices", "documents", "events"];

export const canWrite = (table: TableName, role: Role) => role !== "member" || !managerOnly.includes(table);
export const canDelete = (_table: TableName, role: Role) => role === "admin";

/** Case statuses only a manager may set. */
export const MANAGER_CASE_STATUS = ["approved", "rejected", "closed"];
