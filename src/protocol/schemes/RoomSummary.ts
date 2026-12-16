import {RoomType} from "./Room";

export interface RoomSummaryExtras {
    isPrivate: boolean;
    isInvitationOnly: boolean;
}

export interface RoomSummary {
    id: string;
    spaceId?: string;
    name: string;
    description: string;
    memberCount: number;
    type: RoomType;
    extras?: RoomSummaryExtras;
    defaultTopicId?: string | null;
    archivedAt?: string | null;
}
