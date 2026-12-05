import {SpaceAdmission} from "../SpaceAdmission";

export interface SpaceAdmissionsCreated {
    spaceId: string;
    admissions: SpaceAdmission[];
    unknownNicks: string[];
    invalidEmails: string[];
    invalidDomains: string[];
    publicDomains: string[];
}
