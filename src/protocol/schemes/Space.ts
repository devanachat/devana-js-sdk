import {Role} from "./Role";

export type SpaceDiscoverable = 'NotRequested' | 'Requested' | 'Accepted' | 'Declined';

export enum SpaceIntent {
    Community = 'Community',
    Friends = 'Friends',
    Team = 'Team',
}

export enum SpaceFlag {
    Private = 1 << 0,
    Insight = 1 << 1,
    EmoticonsUsableOutside = 1 << 2,
    GuestsBlocked = 1 << 3,
    VpnBlocked = 1 << 4,
    AppsBlocked = 1 << 5,
}

export interface Space {
    id: string;
    name: string;
    description: string;
    roles: Role[];
    systemRoom: string | null;
    defaultRooms: string[];
    icon: string | null;
    banner: string | null;
    discoverable: SpaceDiscoverable;
    flags: number;
    guestRole: string | null;
    organizationId: string | null;
}