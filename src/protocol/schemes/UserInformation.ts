import {User} from "./User";
import {SpaceSummary} from "./SpaceSummary";
import {RoomSummary} from "./RoomSummary";

export type LinkedAccountConfidence = 'certain' | 'probable' | 'possible';

export type LinkedAccountReason = 'SameDevice' | 'SameDeviceAndNetwork' | 'SameNetwork';

export interface LinkedAccount {
    user: User;
    confidence: LinkedAccountConfidence;
    lastSeenTogether: string | null;
    reason: LinkedAccountReason | null;
    carriesBans: boolean;
}

export interface LinkedAccounts {
    accounts: LinkedAccount[];
    hiddenCount: number;
    networkTooCrowded: boolean;
    windowDays: number;
    commonDeviceSkippedCount: number;
}

export interface UserInformation {
    user: User;
    firstSeenAt: string;
    lastSeenAt: string;
    spaces: SpaceSummary[];
    rooms: RoomSummary[];
    linkedAccounts: LinkedAccounts | null;
}