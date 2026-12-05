import {User} from "./User";

export interface OrganizationUser {
    user: User;
    email: string | null;
    disabled: boolean;
    spaceIds: string[];
}
