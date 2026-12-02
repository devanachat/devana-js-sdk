import {User} from "./User";
import {ChatLocation} from "./ChatLocation";
import {MessageReaction} from "./Reaction";
import {MessagePoll} from "./MessagePoll";
import {MessageEmbed} from "./MessageEmbed";
import {MessageCall} from "./MessageCall";

export type MessageType = 'Text'|'RoomJoin'|'RoomMemberAdd'|'RoomLeave'|'SpaceJoin'|'SpaceLeave'|'TopicChange'|'CustomNickChange'|'Ephemeral'|'Poll'|'RoomRename'|'Call'|'CallJoin'|'CallLeave';

/**
 * Mention targets a message actually reached, as resolved by the server: role
 * mentions the author was not allowed to fire are absent, even though they stay
 * in the content. Null when the message mentions nobody.
 */
export interface MessageMentions {
    userIds: string[];
    roleIds: string[];
}

export interface MessageAuthor {
    user: User;
    customNick?: string;
    color?: string;
}

export interface MessageApp {
    name: string;
    domain: string;
}

export interface Message {
    id: string;
    location: ChatLocation;
    createdAt: string;
    type: MessageType;
    author: MessageAuthor;
    content?: string;
    topicRef: string | null;
    attachments: string[] | null;
    reactions: MessageReaction[];
    poll?: MessagePoll;
    call?: MessageCall | null;
    mentions: MessageMentions | null;
    editedAt?: string | null;
    replyTo?: string | null;
    embed?: MessageEmbed | null;
    app?: MessageApp | null;
}