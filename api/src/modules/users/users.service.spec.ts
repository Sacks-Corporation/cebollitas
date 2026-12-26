import { randomUUID } from "node:crypto";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import * as path from "node:path";
import { RankingRow } from "../../core/scoring";
import { DataStoreService, Dict } from "../../persistence/data-store.service";
import { EventsService } from "../events/events.service";
import { RankingsService } from "../rankings/rankings.service";
import { UsersService } from "./users.service";
import { ProfileUpdate } from "./users.schemas";

const row = (
  userId: string,
  totalPoints: number,
  attendancePercentage = 50,
  absences = 2,
): RankingRow => ({
  userId,
  name: userId,
  nickname: null,
  photoId: null,
  totalPoints,
  attendancePercentage,
  absences,
});

function build(users: Dict[], events: Dict[], ranking: RankingRow[]) {
  const store = {
    getAllowedUsers: async () => users,
    eventsRepo: { read: async () => events },
  };
  const rankings = {
    getRankings: async () => ranking,
  } as unknown as RankingsService;
  const eventsService = new EventsService(store as unknown as DataStoreService);
  return new UsersService(
    store as unknown as DataStoreService,
    rankings,
    eventsService,
  );
}

const identity = { id: "u1", email: "u1@x.com", name: "User One" };

describe("ProfileUpdate", () => {
  it("allows reserved-looking nicknames and tracks omitted values separately", () => {
    expect(ProfileUpdate.parse({ nickname: "__unchanged__" })).toMatchObject({
      nickname: "__unchanged__",
      nicknameProvided: "true",
    });
    expect(ProfileUpdate.parse({})).toMatchObject({ nickname: null, nicknameProvided: "false" });
  });
});

describe("UsersService.getMe", () => {
  const users = [
    {
      id: "u1",
      name: "User One",
      email: "u1@x.com",
      roles: ["CEBOLLITAS"],
      nickname: "Uno",
      photoId: "p1",
    },
    { id: "u2", name: "User Two", email: "u2@x.com", roles: ["CEBOLLITAS"] },
  ];

  it("derives rank, totalRanked and stats from the rankings", async () => {
    const service = build(
      users,
      [],
      [row("u2", 300), row("u1", 200, 80, 1), row("u3", 100)],
    );
    const { user } = await service.getMe(identity, 2026);
    expect(user.info).toEqual({
      rank: 2,
      totalRanked: 3,
      points: 200,
      attendance: 80,
      absences: 1,
      organizations: 0,
    });
    expect(user).toMatchObject({
      id: "u1",
      fullName: "User One",
      nickname: "Uno",
      photoId: "p1",
      roles: ["CEBOLLITAS"],
    });
  });

  it("counts organizations by organizerId, not creatorId", async () => {
    const events = [
      { id: "e1", date: "2026-01-01", organizerId: "u1", creatorId: "u2" },
      { id: "e2", date: "2026-01-02", organizerId: "u2", creatorId: "u1" },
      { id: "e3", date: "2026-01-03", organizerId: "u1", creatorId: "u1" },
    ];
    const { user } = await build(users, events, [row("u1", 10)]).getMe(identity, 2026);
    expect(user.info.organizations).toBe(2);
  });

  it("returns rank null and zeroed stats when the user has no ranking row", async () => {
    const { user } = await build(users, [], [row("u2", 300)]).getMe(identity, 2026);
    expect(user.info).toEqual({
      rank: null,
      totalRanked: 1,
      points: 0,
      attendance: 0,
      absences: 0,
      organizations: 0,
    });
  });

  it("serializes missing nickname and photoId as null", async () => {
    const { user } = await build(users, [], []).getMe({
      id: "u2",
      email: "u2@x.com",
      name: "User Two",
    }, 2026);
    expect(user.nickname).toBeNull();
    expect(user.photoId).toBeNull();
  });

  it("falls back to the token identity when the user is not stored", async () => {
    const { user } = await build([], [], []).getMe(identity, 2026);
    expect(user).toMatchObject({
      id: "u1",
      fullName: "User One",
      email: "u1@x.com",
      roles: [],
      nickname: null,
      photoId: null,
    });
    expect(user.info.rank).toBeNull();
  });
});

describe("UsersService.getMyEvents", () => {
  it("returns only organized events, newest first, serialized", async () => {
    const events = [
      {
        id: "a",
        title: "A",
        date: "2026-01-10",
        createdAt: "2026-01-01T00:00:00",
        updatedAt: "2026-01-01T00:00:00",
        organizerId: "u1",
      },
      {
        id: "b",
        title: "B",
        date: "2026-03-10",
        createdAt: "2026-03-01T00:00:00",
        updatedAt: "2026-03-01T00:00:00",
        organizerId: "u2",
        creatorId: "u1",
      },
      {
        id: "c",
        title: "C",
        date: "2026-03-10",
        createdAt: "2026-03-02T00:00:00",
        updatedAt: "2026-03-02T00:00:00",
        organizerId: "u1",
      },
      {
        id: "d",
        title: "D",
        date: "2026-02-10",
        createdAt: "2026-02-01T00:00:00",
        updatedAt: "2026-02-01T00:00:00",
        organizerId: "u1",
      },
    ];
    const result = await build([], events, []).getMyEvents(identity, 2026);
    expect(result.map((event) => event.id)).toEqual(["c", "d", "a"]);
    expect(result[0]).toHaveProperty("voteAverage", null);
  });
});

describe("UsersService.updateMe", () => {
  it("stores nullable profile fields and persists the image on the current user", async () => {
    const storedUsers = [
      {
        id: "u1",
        name: "User One",
        email: "u1@x.com",
        roles: ["CEBOLLITAS"],
        nickname: "Uno",
        photoId: "old-photo",
      },
    ];
    const store = {
      getAllowedUsers: async () => storedUsers,
      updateAllowedUser: async (_id: string, updates: Dict) => {
        Object.assign(storedUsers[0], updates);
        return storedUsers[0];
      },
      eventsRepo: { read: async () => [] },
    };
    const rankings = { getRankings: async () => [] } as unknown as RankingsService;
    const service = new UsersService(
      store as unknown as DataStoreService,
      rankings,
      new EventsService(store as unknown as DataStoreService),
    );

    await service.updateMe(identity, null, null, 2026);
    expect(storedUsers[0]).toMatchObject({ nickname: null, photoId: null });
  });

  it("keeps the existing image when only the nickname is updated", async () => {
    const storedUsers = [
      { id: "u1", name: "User One", email: "u1@x.com", roles: [], photoId: "photo" },
    ];
    const store = {
      getAllowedUsers: async () => storedUsers,
      updateAllowedUser: async (_id: string, updates: Dict) => {
        Object.assign(storedUsers[0], updates);
        return storedUsers[0];
      },
      eventsRepo: { read: async () => [] },
    };
    const rankings = { getRankings: async () => [] } as unknown as RankingsService;
    const service = new UsersService(
      store as unknown as DataStoreService,
      rankings,
      new EventsService(store as unknown as DataStoreService),
    );

    await service.updateMe(identity, "  Alias  ", undefined, 2026);

    expect(storedUsers[0]).toMatchObject({ nickname: "Alias", photoId: "photo" });
  });

  it("keeps the existing nickname when only the image is updated", async () => {
    const storedUsers = [
      { id: "u1", name: "User One", email: "u1@x.com", roles: [], nickname: "Alias", photoId: "old-photo" },
    ];
    const store = {
      getAllowedUsers: async () => storedUsers,
      updateAllowedUser: async (_id: string, updates: Dict) => {
        Object.assign(storedUsers[0], updates);
        return storedUsers[0];
      },
      eventsRepo: { read: async () => [] },
    };
    const rankings = { getRankings: async () => [] } as unknown as RankingsService;
    const service = new UsersService(
      store as unknown as DataStoreService,
      rankings,
      new EventsService(store as unknown as DataStoreService),
    );

    await service.updateMe(identity, undefined, "new-photo", 2026);

    expect(storedUsers[0]).toMatchObject({ nickname: "Alias", photoId: "new-photo" });
  });
});

describe("DataStoreService.getAllowedUsers", () => {
  it("backfills nickname and photoId with null and persists the fix", async () => {
    const previous = process.env.DATA_DIR;
    const previousMongo = process.env.MONGODB_URI;
    process.env.DATA_DIR = mkdtempSync(
      path.join(tmpdir(), `cebollitas-${randomUUID()}-`),
    );
    delete process.env.MONGODB_URI;
    try {
      const store = new DataStoreService();
      await store.allowedUsersRepo.write([
        {
          id: "u1",
          name: "N",
          email: "e",
          roles: ["CEBOLLITAS"],
          nickname: "Nick",
        },
      ]);
      const users = await store.getAllowedUsers();
      expect(users[0]).toMatchObject({ nickname: "Nick", photoId: null });
      expect((await store.allowedUsersRepo.read())[0]).toHaveProperty(
        "photoId",
        null,
      );
    } finally {
      if (previous === undefined) delete process.env.DATA_DIR;
      else process.env.DATA_DIR = previous;
      if (previousMongo !== undefined) process.env.MONGODB_URI = previousMongo;
    }
  });

  it("serializes concurrent profile updates without losing fields", async () => {
    const previous = process.env.DATA_DIR;
    const previousMongo = process.env.MONGODB_URI;
    process.env.DATA_DIR = mkdtempSync(path.join(tmpdir(), `cebollitas-${randomUUID()}-`));
    delete process.env.MONGODB_URI;
    try {
      const store = new DataStoreService();
      await store.allowedUsersRepo.write([
        { id: "u1", name: "N", email: "e", roles: [], nickname: null, photoId: null },
      ]);

      await Promise.all([
        store.updateAllowedUser("u1", { nickname: "Alias" }),
        store.updateAllowedUser("u1", { photoId: "photo" }),
      ]);

      expect(await store.allowedUsersRepo.read()).toMatchObject([
        { id: "u1", nickname: "Alias", photoId: "photo" },
      ]);
    } finally {
      if (previous === undefined) delete process.env.DATA_DIR;
      else process.env.DATA_DIR = previous;
      if (previousMongo !== undefined) process.env.MONGODB_URI = previousMongo;
    }
  });
});
