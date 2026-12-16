export interface ErrorDetails {
    roomId?: string;
}

export interface Error {
    code: string;
    message: string;
    details?: ErrorDetails | null;
    subcode?: string | null;
}

export enum ErrorCode {
    AccessDenied = 'AccessDeniedException',
    Authentication = 'AuthenticationException',
    CallFull = 'CallFullException',
    CallMode = 'CallModeException',
    CallNotFound = 'CallNotFoundException',
    CallsNotAccepted = 'CallsNotAcceptedException',
    CallsUnavailable = 'CallsUnavailableException',
    CommandRateLimitExceeded = 'CommandRateLimitExceededException',
    InvalidSearchQuery = 'InvalidSearchQueryException',
    MessageSearchUnavailable = 'MessageSearchUnavailableException',
    MessageNotFound = 'MessageNotFoundException',
    MissingScope = 'MissingScopeException',
    ReactionExistsAlready = 'ReactionExistsAlreadyException',
    RoomArchived = 'RoomArchivedException',
    RoomIgnored = 'RoomIgnoredException',
    RoomNotFound = 'RoomNotFoundException',
    SavedItemsLimitReached = 'SavedItemsLimitReachedException',
    SpaceJoinRestricted = 'SpaceJoinRestrictedException',
    TooManyCallInvitees = 'TooManyCallInviteesException',
    TopicNotFound = 'TopicNotFoundException',
    UserNotFound = 'UserNotFoundException',
    UserType = 'UserTypeException',
}
