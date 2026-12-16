import {ChatStateTracker} from "./ChatStateTracker";
import {IndexedCollection, ObservableIndexedObjectCollection} from "../IndexedObjectCollection";
import {
    NewRole,
    NewRoom,
    Role,
    RoleDeleted,
    RoleUpdated,
    RoomDeleted,
    RoomSummary,
    RoomSummaryUpdated,
    RoomUpdated,
    Session,
    Space,
    SpaceDeleted,
    SpaceJoined,
    SpaceLeft,
    SpaceMember,
    SpaceMemberFlag,
    SpaceFlag,
    SpaceMemberJoined,
    SpaceMemberLeft,
    SpaceMembers,
    SpaceMemberUpdated,
    SpaceRooms,
    SpaceUpdated,
    UserUpdated
} from "../protocol";
import {DeferredTask, PromiseRegistry} from "./AsyncUtils";
import {reorderRolesOnPriorityUpdate} from "./functions";
import {SpaceRoomsSnapshot} from "./StateSnapshot";

export class SpacesManager {
    private readonly list = new ObservableIndexedObjectCollection<Space>('id');
    private readonly roles = new IndexedCollection<string, ObservableIndexedObjectCollection<Role>>();
    private readonly rooms = new IndexedCollection<string, ObservableIndexedObjectCollection<RoomSummary>>();
    private readonly roomIdToSpaceId = new IndexedCollection<string, string>();
    private readonly members = new IndexedCollection<string, ObservableIndexedObjectCollection<SpaceMember>>();
    private readonly deferredSession = new DeferredTask();
    private readonly roomsPromises = new PromiseRegistry();
    private readonly membersPromises = new PromiseRegistry();

    public constructor(private tracker: ChatStateTracker) {
        this.tracker.client.on('NewRoom', ev => this.handleNewRoom(ev));
        this.tracker.client.on('RoomDeleted', ev => this.handleRoomDeleted(ev));
        this.tracker.client.on('RoomUpdated', ev => this.handleRoomUpdated(ev));
        this.tracker.client.on('SpaceDeleted', ev => this.handleSpaceDeleted(ev));
        this.tracker.client.on('SpaceUpdated', ev => this.handleSpaceUpdated(ev));
        this.tracker.client.on('SpaceJoined', ev => this.handleSpaceJoined(ev));
        this.tracker.client.on('SpaceLeft', ev => this.handleSpaceDeleted(ev));
        this.tracker.client.on('SpaceMemberJoined', ev => this.handleSpaceMemberJoined(ev));
        this.tracker.client.on('SpaceMemberLeft', ev => this.handleSpaceMemberLeft(ev));
        this.tracker.client.on('SpaceMembers', ev => this.handleSpaceMembers(ev));
        this.tracker.client.on('SpaceRooms', ev => this.handleSpaceRooms(ev));
        this.tracker.client.on('RoomSummaryUpdated', ev => this.handleRoomSummaryUpdated(ev));
        this.tracker.client.on('SpaceMemberUpdated', ev => this.handleSpaceMemberUpdated(ev));
        this.tracker.client.on('UserUpdated', ev => this.handleUserUpdated(ev));
        this.tracker.client.on('NewRole', ev => this.handleNewRole(ev));
        this.tracker.client.on('RoleDeleted', ev => this.handleRoleDeleted(ev));
        this.tracker.client.on('RoleUpdated', ev => this.handleRoleUpdated(ev));
        this.tracker.client.on('Session', ev => this.handleSession(ev));
    }

    /**
     * Get collection of all the spaces you are in.
     */
    public async get(): Promise<ObservableIndexedObjectCollection<Space>> {
        await this.deferredSession.promise;
        return this.list;
    }

    /**
     * Get collection of space roles.
     */
    public async getRoles(spaceId: string): Promise<ObservableIndexedObjectCollection<Role> | undefined> {
        await this.deferredSession.promise;
        return this.roles.get(spaceId);
    }

    /**
     * Get collection of the all available rooms inside given space.
     */
    public async getRooms(spaceId: string): Promise<ObservableIndexedObjectCollection<RoomSummary> | undefined> {
        if (this.roomsPromises.notExist(spaceId)) {
            this.roomsPromises.registerByFunction(async () => {
                const result = await this.tracker.client.send('GetSpaceRooms', {id: spaceId});
                if (result.error) {
                    throw result.error;
                }
                this.handleSpaceRooms(result.data);
            }, spaceId);
        }

        await this.roomsPromises.get(spaceId);
        return this.rooms.get(spaceId);
    }

    /**
     * Drop the cached room listing of the space and fetch it again from the server.
     * Room visibility depends on things this client is not notified about (invitations,
     * permission changes), so the listing needs a way to be pulled anew on demand.
     */
    public async refreshRooms(spaceId: string): Promise<ObservableIndexedObjectCollection<RoomSummary> | undefined> {
        this.roomsPromises.forget(spaceId);
        return this.getRooms(spaceId);
    }

    /**
     * Get collection of space members.
     */
    public async getMembers(spaceId: string): Promise<ObservableIndexedObjectCollection<SpaceMember> | undefined> {
        if (this.membersPromises.notExist(spaceId)) {
            this.membersPromises.registerByFunction(async () => {
                const result = await this.tracker.client.send('GetSpaceMembers', {id: spaceId});
                if (result.error) {
                    throw result.error;
                }
                this.handleSpaceMembers(result.data);
            }, spaceId);
        }

        await this.membersPromises.get(spaceId);
        return this.members.get(spaceId);
    }

    /**
     * Get a space member representing the current user.
     */
    public async getMe(spaceId: string): Promise<SpaceMember | undefined> {
        const userId = (await this.tracker.getMe()).id;

        if (! this.list.has(spaceId)) {
            // User is not in passed space.
            return undefined;
        }

        const members = await this.getMembers(spaceId);
        return members?.items.find(member => member.user.id === userId);
    }

    /**
     * For internal use.
     * @internal
     */
    public _exportSpaces(): Space[] {
        return this.list.items;
    }

    /**
     * Room listings of the joined spaces only - of other spaces they are fetched for a moment's look.
     * @internal
     */
    public _exportSpaceRooms(): SpaceRoomsSnapshot[] {
        return Array.from(this.rooms.items)
            .filter(([spaceId]) => this.list.has(spaceId))
            .map(([spaceId, summaries]) => ({spaceId, summaries: summaries.items}));
    }

    /**
     * For internal use.
     * @internal
     */
    public _importSpaces(spaces: Space[], spaceRooms: SpaceRoomsSnapshot[]): void {
        this.addJoinedSpaces(...spaces);

        for (const {spaceId, summaries} of spaceRooms) {
            if (this.list.has(spaceId)) {
                this.handleSpaceRooms({id: spaceId, summaries});
                // Served from the snapshot until the session invalidates it.
                this.roomsPromises.register(Promise.resolve(), spaceId);
            }
        }

        this.deferredSession.resolve();
    }

    private handleNewRole(ev: NewRole): void {
        this.roles.get(ev.spaceId).set(ev.role);
        this.syncSpaceRoles(ev.spaceId);
    }

    private handleNewRoom(ev: NewRoom): void {
        this.rooms.get(ev.spaceId)?.set(ev.summary);
        this.roomIdToSpaceId.set([ev.summary.id, ev.spaceId]);
    }

    private handleRoomUpdated(ev: RoomUpdated): void {
        if (ev.room.spaceId && this.rooms.has(ev.room.spaceId)) {
            const rooms = this.rooms.get(ev.room.spaceId);
            rooms.set({
                ...rooms.get(ev.room.id),
                name: ev.room.name,
                description: ev.room.description,
                archivedAt: ev.room.archivedAt,
            } as RoomSummary);
        }
    }

    private async handleRoomDeleted(ev: RoomDeleted): Promise<void> {
        const spaceId = this.roomIdToSpaceId.get(ev.id);
        this.roomIdToSpaceId.delete(ev.id);

        if (! spaceId) {
            return;
        }

        const space = this.list.get(spaceId);

        this.rooms.get(spaceId)?.delete(ev.id);

        if (space && (space.systemRoom === ev.id || space.defaultRooms.includes(ev.id))) {
            this.list.set({
                ...space,
                systemRoom: space.systemRoom === ev.id ? null : space.systemRoom,
                defaultRooms: space.defaultRooms.filter(roomId => roomId !== ev.id),
            });
        }
    }

    private handleRoleDeleted(ev: RoleDeleted): void {
        this.roles.get(ev.spaceId).delete(ev.id);

        const space = this.list.get(ev.spaceId);

        if (space?.guestRole === ev.id) {
            this.list.set({...space, guestRole: null});
        }

        this.syncSpaceRoles(ev.spaceId);
    }

    /**
     * Keep the roles listed on the space object in line with the roles collection.
     */
    private syncSpaceRoles(spaceId: string): void {
        const space = this.list.get(spaceId);

        if (space) {
            this.list.set({...space, roles: this.roles.get(spaceId).items});
        }
    }

    private handleSpaceUpdated(ev: SpaceUpdated): void {
        const oldFlags = this.list.get(ev.space.id)?.flags ?? ev.space.flags;
        this.list.set(ev.space);

        // Members are limited in private spaces only, so with this flag the rooms and members the server hands out change
        if ((oldFlags ^ ev.space.flags) & SpaceFlag.Private) {
            this.refetchLoaded(this.roomsPromises, ev.space.id, () => this.getRooms(ev.space.id));
            this.refetchLoaded(this.membersPromises, ev.space.id, () => this.getMembers(ev.space.id));
        }
    }

    private handleSpaceDeleted(ev: SpaceDeleted | SpaceLeft): void {
        const roomIds = this.rooms.get(ev.id)?.items.map(item => item.id) ?? [];
        this.roomIdToSpaceId.delete(...roomIds);

        this.roles.delete(ev.id);
        this.members.delete(ev.id);
        this.membersPromises.forget(ev.id);
        this.rooms.delete(ev.id);
        this.roomsPromises.forget(ev.id);
        this.list.delete(ev.id);
    }

    private handleSpaceJoined(ev: SpaceJoined): void {
        this.addJoinedSpaces(ev.space);
    }

    private addJoinedSpaces(...spaces: Space[]): void {
        this.roles.set(...(spaces.map(space => [
            space.id,
            new ObservableIndexedObjectCollection<Role>('id', space.roles)
        ]) as [string, ObservableIndexedObjectCollection<Role>][]));
        this.list.set(...spaces);
    }

    private handleSpaceMemberJoined(ev: SpaceMemberJoined): void {
        if (this.members.has(ev.spaceId)) {
            this.members.get(ev.spaceId).set(ev.member);
        }
    }

    private handleSpaceMemberLeft(ev: SpaceMemberLeft): void {
        if (this.members.has(ev.spaceId)) {
            this.members.get(ev.spaceId).delete(ev.userId);
        }
    }

    private handleSpaceMembers(ev: SpaceMembers): void {
        if (! this.members.has(ev.id)) {
            this.members.set([
                ev.id,
                new ObservableIndexedObjectCollection(member => member?.user.id, ev.members)
            ]);
        } else {
            // Reconcile into the existing (bound) collection so a reconnect
            // refetch updates it in place instead of leaving stale members.
            this.members.get(ev.id).reconcile(...ev.members);
        }
    }

    private handleSpaceRooms(ev: SpaceRooms): void {
        if (! this.rooms.has(ev.id)) {
            this.rooms.set([ev.id, new ObservableIndexedObjectCollection('id', ev.summaries)]);
        } else {
            this.rooms.get(ev.id).reconcile(...ev.summaries);
        }
        ev.summaries.forEach(summary => this.roomIdToSpaceId.set([summary.id, ev.id]));
    }

    private async handleRoomSummaryUpdated(ev: RoomSummaryUpdated): Promise<void> {
        const spaceId = this.roomIdToSpaceId.get(ev.summary.id);
        const summariesPromise = this.roomsPromises.get(spaceId);

        /**
         * Update summary only if the list was already loaded.
         * RoomSummaryUpdated event has a partial summary, so we need to update the existing summary by merging it.
         */
        if (spaceId && summariesPromise) {
            await summariesPromise;

            const summaries = this.rooms.get(spaceId);
            const oldSummary = summaries.get(ev.summary.id);
            let newSummary: RoomSummary;

            if (oldSummary) {
                newSummary = {...oldSummary, ...ev.summary};
            } else {
                newSummary = ev.summary;
            }

            summaries.set(newSummary);
        }
    }

    private handleSpaceMemberUpdated(ev: SpaceMemberUpdated): void {
        const members = this.members.get(ev.spaceId);
        const member = members?.get(ev.userId);

        // A limited member holds only a part of the members, so the update may be about somebody it never got
        if (member) {
            members.set({...ev.member, user: member.user});
        }

        const concernsLimited = ((member?.flags ?? 0) | (ev.member.flags ?? 0)) & SpaceMemberFlag.Limited;

        // The rooms and members the server hands to this user follow the rooms it is limited to, and this event
        // is the only notice of their change
        if (concernsLimited && ev.userId === this.tracker.me?.id) {
            this.refetchLoaded(this.roomsPromises, ev.spaceId, () => this.getRooms(ev.spaceId));
            this.refetchLoaded(this.membersPromises, ev.spaceId, () => this.getMembers(ev.spaceId));
        }
    }

    private refetchLoaded(promises: PromiseRegistry, spaceId: string, fetch: () => Promise<unknown>): void {
        if (promises.notExist(spaceId)) {
            return;
        }

        promises.forget(spaceId);
        fetch().catch(() => promises.forget(spaceId));
    }

    private handleRoleUpdated(ev: RoleUpdated): void {
        const roles = this.roles.get(ev.spaceId);
        const oldRole = roles.get(ev.role.id);
        const newRole = ev.role;
        const rolesToUpdate = [newRole];

        if (oldRole.priority !== newRole.priority) {
            rolesToUpdate.push(
                ...reorderRolesOnPriorityUpdate(roles.items, oldRole, newRole)
            );
        }

        this.roles.get(ev.spaceId).set(...rolesToUpdate);
        this.syncSpaceRoles(ev.spaceId);
    }

    private handleSession(ev: Session): void {
        const stateSpaceIds = new Set(ev.state.spaces.map(space => space.id));

        // Remove only spaces that were left/deleted on the server during the
        // downtime, reusing the cascade cleanup (roles, rooms, members, index).
        const removedSpaceIds = this.list.items
            .filter(space => ! stateSpaceIds.has(space.id))
            .map(space => space.id);
        for (const spaceId of removedSpaceIds) {
            this.handleSpaceDeleted({ id: spaceId } as SpaceDeleted);
        }

        // Invalidate lazy caches (rooms/members) but keep their objects so the
        // next access refetches and reconciles them in place.
        this.roomsPromises.forgetAll();
        this.membersPromises.forgetAll();

        // Reconcile roles in place (kept, possibly bound object) and upsert the
        // spaces from the authoritative snapshot.
        for (const space of ev.state.spaces) {
            if (this.roles.has(space.id)) {
                this.roles.get(space.id).reconcile(...space.roles);
            } else {
                this.roles.set([
                    space.id,
                    new ObservableIndexedObjectCollection<Role>('id', space.roles),
                ]);
            }
        }

        this.list.set(...ev.state.spaces);

        this.deferredSession.resolve();
    }

    private handleUserUpdated(ev: UserUpdated): void {
        this.members.items.forEach((members) => {
            const member = members.get(ev.user.id);

            if (! member) {
                // Skip space; updated user is not here
                return;
            }

            members.set({...member, user: ev.user});
        });
    }
}