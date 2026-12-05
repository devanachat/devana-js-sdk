import {OrganizationUser} from "../OrganizationUser";

export interface OrganizationUsers {
    organizationId: string;
    users: OrganizationUser[];
}
