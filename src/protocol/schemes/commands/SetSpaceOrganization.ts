export interface SetSpaceOrganization {
    spaceId: string;
    organizationId: string | null;
    deleteOrganization?: boolean;
}
