import {Topic} from "./Topic";
import {User} from "./User";
import {RoomStream} from "./RoomStream";
import {RoomHistory} from "./RoomHistory";
import {PmParticipant} from "./PmParticipant";
import {RoomCall} from "./RoomCall";

export type RoomType = 'Text' | 'ClassicText' | 'Pm';

export interface Room {
    id: string;
    spaceId: string | null;
    name: string;
    description: string;
    type: RoomType;
    defaultTopic: Topic | null;
    participants: PmParticipant[] | null;
    /** @deprecated */
    recipients: User[] | null;
    flags: number;
    stream: RoomStream | null;
    history: RoomHistory | null;
    call: RoomCall;
    archivedAt: string | null;
}
