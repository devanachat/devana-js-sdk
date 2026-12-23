export interface OrganizationStorageUser {
    userId: string;
    /** Files in the spaces of the pool. */
    spacesBytes: number;
    /** Files in private conversations, counted only for users of the organization, also the deleted ones. */
    privateBytes: number;
}

/**
 * Storage the paid spaces of the organization share with the private conversations of its users.
 */
export interface OrganizationStorage {
    organizationId: string;
    /** `null` means unlimited. */
    limitBytes: number | null;
    /** Spaces the pool consists of; without any there is no pool. */
    spaceIds: string[];
    /** Everyone whose files take the storage, people from outside of the organization included. */
    users: OrganizationStorageUser[];
}
