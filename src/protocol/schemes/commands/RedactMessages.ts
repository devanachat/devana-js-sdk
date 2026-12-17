import {ChatLocation} from "../ChatLocation";

/**
 * Either one message by `messageId`, or the newest messages of `authorId` in a room or topic given as `location`,
 * at most 1000. Answered with `MessageRedaction`.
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
