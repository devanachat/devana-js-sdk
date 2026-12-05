import {User} from "./User";

export interface SpaceMember {
    user: User | null;
    roles: string[];
    customNick: string | null;
    customAvatar: string|null;
    flags: number;
}

export enum SpaceMemberFlag {
    Limited = 1 << 0,
}
