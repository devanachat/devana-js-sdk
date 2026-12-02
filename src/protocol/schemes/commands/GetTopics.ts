export interface GetTopics {
    roomId: string;
    topicIds?: string[] | null;
    limit?: number;
    cursor?: string;
}