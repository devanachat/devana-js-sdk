import {UserInformation} from "../UserInformation";

export interface UserInfo {
    info: UserInformation;
    extras: Record<string, unknown> | null;
}