import {ChatLocation} from "../ChatLocation";

/**
 * Either one message by `messageId` (answered with `Ok`), or the newest messages of `authorId` in a room or topic
 * given as `location`, at most 1000 (answered with `MessageRedaction`).
 */
export interface RedactMessages {
    messageId?: string;
    location?: ChatLocation;
    authorId?: string;
    /**
     * ISO date.
     */
    since?: string;
    /**
     * ISO date.
     */
    until?: string;
}
