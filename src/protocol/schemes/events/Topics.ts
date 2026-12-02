import {ChatLocation} from "../ChatLocation";
import {Topic} from "../Topic";

export interface Topics {
    location: ChatLocation;
    topics: Topic[];
    cursor: string | null;
}