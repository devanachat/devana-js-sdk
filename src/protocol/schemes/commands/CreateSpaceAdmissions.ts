export interface CreateSpaceAdmissions {
    spaceId: string;
    nicks?: string[];
    emails?: string[];
    domains?: string[];
    notify?: boolean;
    roomIds?: string[] | null;
    organizationUser?: boolean;
}
