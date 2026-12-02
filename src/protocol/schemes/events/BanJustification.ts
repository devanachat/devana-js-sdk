import {ChatLocation} from "../ChatLocation";
import {BanType} from "../BanObject";
import {LinkedAccountReason} from "../UserInformation";

export type PermissionLayerName = 'Global' | 'Space' | 'Room' | 'Topic';

export type BanFindingSource = 'direct' | 'linkedAccount' | 'sharedDevice' | 'sharedNetwork';

export type BanEffect = 'blocksEntry' | 'blocksMessages' | 'recreatesQuarantine' | 'expired';

export type AccessObstacle = 'invitationRequired' | 'notSpaceMember' | 'notConversationParty' | 'missingWritePermission' | 'notAMember';

export interface BanFinding {
    banId: string;
    type: BanType;
    layer: PermissionLayerName;
    source: BanFindingSource;
    linkReason: LinkedAccountReason | null;
    effect: BanEffect;
    autoQuarantine: boolean;
    reason: string;
    bannedUserId: string;
    bannedUserNick: string;
    banningUserId: string | null;
    banningUserNick: string | null;
    createdAt: string;
    expiresAt: string | null;
    parentBanId: string | null;
    parentBannedUserId: string | null;
    parentBannedUserNick: string | null;
    parentExpiresAt: string | null;
}

export interface BanJustification {
    userId: string;
    userNick: string;
    location: ChatLocation;
    layer: PermissionLayerName;
    canEnter: boolean;
    canWriteMessages: boolean;
    isImmune: boolean;
    findings: BanFinding[];
    obstacles: AccessObstacle[];
}
