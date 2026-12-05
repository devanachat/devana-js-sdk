import {SpaceSummary as SpaceSummaryScheme} from "../SpaceSummary";

export type SpaceSummaryRestriction = 'Invitation' | 'Domain' | 'OrganizationUser';

export interface SpaceSummary {
    summary: SpaceSummaryScheme;
    restriction: SpaceSummaryRestriction | null;
}