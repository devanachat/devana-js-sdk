import {MessageApp} from "./Message";

export enum AuditAction {
    SpaceEdited = 'SpaceEdited',
    SpaceAdmissionsAdded = 'SpaceAdmissionsAdded',
    SpaceAdmissionRemoved = 'SpaceAdmissionRemoved',
    PlanChanged = 'PlanChanged',
    RoomCreated = 'RoomCreated',
    RoomEdited = 'RoomEdited',
    RoomArchived = 'RoomArchived',
    RoomUnarchived = 'RoomUnarchived',
    RoomDeleted = 'RoomDeleted',
    MessagePinned = 'MessagePinned',
    MessageUnpinned = 'MessageUnpinned',
    RoleCreated = 'RoleCreated',
    RoleEdited = 'RoleEdited',
    RoleDeleted = 'RoleDeleted',
    RoleAssigned = 'RoleAssigned',
    RoleUnassigned = 'RoleUnassigned',
    PermissionOverwritesEdited = 'PermissionOverwritesEdited',
    OwnerAdded = 'OwnerAdded',
    OwnerRemoved = 'OwnerRemoved',
    UserBanned = 'UserBanned',
    UserMuted = 'UserMuted',
    BanLifted = 'BanLifted',
    UserKicked = 'UserKicked',
    MessageRedacted = 'MessageRedacted',
    AuthorMessagesRedacted = 'AuthorMessagesRedacted',
    CallMemberMuted = 'CallMemberMuted',
    CallMemberKicked = 'CallMemberKicked',
    MembersAddedToRoom = 'MembersAddedToRoom',
    RoomInvitationsAdded = 'RoomInvitationsAdded',
    RoomInvitationsRemoved = 'RoomInvitationsRemoved',
    MemberRoomsLimited = 'MemberRoomsLimited',
    MemberProfileEdited = 'MemberProfileEdited',
    EmoticonCreated = 'EmoticonCreated',
    EmoticonDeleted = 'EmoticonDeleted',
    MemberJoinedSpace = 'MemberJoinedSpace',
    MemberLeftSpace = 'MemberLeftSpace',
    MessageEdited = 'MessageEdited',
}

/**
 * An edited field with its value before and after, as the protocol sends it.
 */
export interface AuditLogChange {
    old: unknown;
    new: unknown;
}

/**
 * One action in a space, written only when it is known who acted. `data` depends on the action; edits carry
 * `changes`.
 */
export interface AuditLogEntry {
    id: string;
    action: AuditAction;
    /**
     * Null only for `PlanChanged`.
     */
    actorId: string | null;
    /**
     * The application that acted for the user.
     */
    app: MessageApp | null;
    createdAt: string;
    roomId: string | null;
    targetUserId: string | null;
    /**
     * The role, emoticon, message, ban or admission entry the action was about.
     */
    targetId: string | null;
    data: {
        changes?: Record<string, AuditLogChange>;
        [key: string]: unknown;
    };
}
