/**
 * What a package is attached to. A space package and a user package never describe the same
 * feature, so entitlements of the two targets are never merged, summed or prioritised.
 */
export type EntitlementTarget = 'Space' | 'User';

/**
 * Subject the entitlements belong to, as the billing service knows it.
 */
export interface EntitlementsSubject {
    target: EntitlementTarget;
    id: string;
}

/**
 * Value of a single entitlement: a flag, a numeric limit ({@link NO_LIMIT} means unlimited)
 * or a dictionary value. A dictionary states its numbers as strings.
 */
export type EntitlementValue = boolean | number | string;

/**
 * Entitlement keys granted by the package, keyed by {@link SpaceFeature} or {@link UserFeature}.
 * A feature the package does not grant is simply absent.
 */
export type EntitlementsMap = Record<string, EntitlementValue>;

/**
 * What the modules of the chat server add to the answer of `GetEntitlements`. The package says
 * how much a subject may take, these say how much of it is already gone.
 */
export interface EntitlementsExtras {
    storageUsedBytes?: number | null;
    /**
     * Storage shared within the organization the subject belongs to; absent when the organization has none. A file has to
     * fit both this and the limits of the subject. `null` means no limit and an unknown usage respectively.
     */
    organizationStorage?: {
        limitBytes: number | null;
        usedBytes: number | null;
    };
}

/**
 * Value of a numeric limit that is not limited at all.
 */
export const NO_LIMIT = -1;

/**
 * Entitlement keys of space packages.
 */
export enum SpaceFeature {
    MembersLimit = 'space.members.limit',
    MembersGuests = 'space.members.guests',
    MembersOrganizationUsers = 'space.members.organization_users',
    RoomsLimit = 'space.rooms.limit',
    RoomsPrivateLimit = 'space.rooms.private_limit',
    RoomsArchive = 'space.rooms.archive',
    RoomsHistoryRotation = 'space.rooms.history_rotation',
    EmoticonsLimit = 'space.emoticons.limit',
    MessageLength = 'space.message.length',
    StorageLimit = 'space.storage.limit',
    StorageSingleFileLimit = 'space.storage.single_file_limit',
    AccessWhitelist = 'space.access.whitelist',
    AccessAppsBlock = 'space.access.apps_block',
    SearchRange = 'space.search.range',
    ContentExport = 'space.content.export',
    ContentAuditLog = 'space.content.auditlog',
    AvMemberLimit = 'space.av.member_limit',
    AvBroadcasterLimit = 'space.av.broadcaster_limit',
    AvQuality = 'space.av.quality',
    UiPurpose = 'app.ui.purpose',
    ApiAccess = 'app.api.access',
    DataSovereignty = 'app.data.sovereignty',
    Support = 'app.support',
}

/**
 * Entitlement keys of user packages.
 */
export enum UserFeature {
    MessageLength = 'user.message.length',
    StorageLimit = 'user.storage.limit',
    StorageSingleFileLimit = 'user.storage.single_file_limit',
    ExternalEmoticons = 'user.external_emoticons',
}

/**
 * How far back a room of the space may be told to keep its history.
 */
export enum HistoryRotation {
    Low = 'low',
    High = 'high',
}

/**
 * What the space is for; a space for work gets the simplified interface.
 */
export enum UiPurpose {
    Work = 'work',
    Fun = 'fun',
}

/**
 * How much of the space search reaches.
 */
export enum SearchRange {
    JoinedRooms = 'joined_rooms',
    AvailableRooms = 'available_rooms',
}

/**
 * Every storage entitlement is stated in megabytes.
 */
export const STORAGE_UNIT_BYTES = 1024 * 1024;
