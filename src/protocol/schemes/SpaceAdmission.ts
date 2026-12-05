import {User} from "./User";

export interface SpaceAdmission {
    id: string;
    spaceId: string;
    user: User | null;
    email: string | null;
    domain: string | null;
    createdBy: string | null;
    createdAt: string;
    expiresAt: string | null;
    roomIds: string[] | null;
    organizationUser: boolean;
    registrationToken: string | null;
}
