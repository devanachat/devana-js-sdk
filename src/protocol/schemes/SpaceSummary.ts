export interface SpaceSummary {
    id: string;
    name: string;
    description: string;
    icon?: string;
    banner?: string;
    memberCount: number | null;
    languages: string[];
}