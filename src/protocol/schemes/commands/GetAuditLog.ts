import {ChatLocation} from "../ChatLocation";
import {AuditAction} from "../AuditLogEntry";

/**
 * The audit log of a space (needs `ViewAuditLog`) or of one of its rooms (`ViewAuditLog` or `ManageRoom` there),
 * newest first.
 */
export interface GetAuditLog {
    location: ChatLocation;
    actorId?: string;
    /**
     * The user on either side of an entry: who acted or whom it concerned.
     */
    userId?: string;
    actions?: AuditAction[];
    /**
     * ISO date; never reaches past what the plan of the space keeps.
     */
    since?: string;
    before?: string;
    /**
     * 50 by default, at most 100.
     */
    limit?: number;
}
