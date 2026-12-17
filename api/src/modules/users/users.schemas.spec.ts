import { serializeUser, serializeUserRef, toPublicUser } from './users.schemas';

describe('toPublicUser', () => {
  it('normalizes missing nickname and photo to null', () => {
    expect(toPublicUser({ id: 'u1', name: 'User One', email: 'u1@x.com' })).toEqual({
      id: 'u1',
      name: 'User One',
      nickname: null,
      photoId: null,
    });
  });

  it('keeps nickname and photo when set, without leaking other fields', () => {
    expect(
      toPublicUser({ id: 'u1', name: 'User One', email: 'u1@x.com', nickname: 'Uno', photoId: 'data:image/png;base64,AA' }),
    ).toEqual({ id: 'u1', name: 'User One', nickname: 'Uno', photoId: 'data:image/png;base64,AA' });
  });
});

describe('serializeUserRef', () => {
  it('embeds nickname and photoId', () => {
    expect(serializeUserRef({ id: 'u1', name: 'A', email: 'a@a.com', nickname: 'Ale', photoId: 'data:x' })).toEqual({
      id: 'u1',
      name: 'A',
      nickname: 'Ale',
      photoId: 'data:x',
    });
  });

  it('uses null when the user has no nickname or photo', () => {
    expect(serializeUserRef({ id: 'u1', name: 'A' })).toEqual({ id: 'u1', name: 'A', nickname: null, photoId: null });
  });
});

describe('serializeUser', () => {
  it('adds nickname and photoId next to the existing fields', () => {
    expect(serializeUser({ id: 'u1', name: 'A', email: 'a@a.com', roles: ['CEBOLLITAS'] })).toEqual({
      id: 'u1',
      name: 'A',
      email: 'a@a.com',
      roles: ['CEBOLLITAS'],
      nickname: null,
      photoId: null,
    });
  });
});
