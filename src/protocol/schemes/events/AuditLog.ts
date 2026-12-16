import {ChatLocation} from "../ChatLocation";
import {AuditLogEntry} from "../AuditLogEntry";
import {User} from "../User";

export interface AuditLog {
    location: ChatLocation;
    entries: AuditLogEntry[];
    /**
     * Everyone the entries name: actors, targets, listed users and admitted users.
     */
    users: User[];
    /**
     * How many days the plan of the space keeps the entries; null without a limit.
     */
    retentionDays: number | null;
    /**
     * Passed as `before`, gives the next, older page; null on the last one.
     */
    before: string | null;
}
