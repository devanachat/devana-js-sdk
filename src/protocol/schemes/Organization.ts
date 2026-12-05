export interface OrganizationSpace {
    id: string;
    name: string;
}

export interface Organization {
    id: string;
    name: string;
    spaces: OrganizationSpace[];
}
