import { list, opt } from '../../common/serialize';
import { pyLiteral, pyModel, pyStr } from '../../common/validation/py-schema';
import { Dict } from '../../persistence/data-store.service';

export const ProfileUpdate = pyModel(
  {
    nickname: pyStr({ maxLength: 50, nullable: true, default: null }),
    nicknameProvided: pyLiteral(['true', 'false'], { default: 'false' }),
    removePhoto: pyLiteral(['true', 'false'], { default: 'false' }),
  },
  {
    name: 'ProfileUpdate',
    before: (data) => ({
      ...data,
      nicknameProvided: Object.prototype.hasOwnProperty.call(data, 'nickname') ? 'true' : 'false',
    }),
  },
);

/** Public identity of a user: safe to embed in any response. */
export interface PublicUser {
  id: string;
  name: string;
  nickname: string | null;
  photoId: string | null;
}

/** Normalize a stored user into its public info (missing values become null). */
export function toPublicUser(user: Dict): PublicUser {
  return {
    id: user.id,
    name: user.name,
    nickname: user.nickname ?? null,
    photoId: user.photoId ?? null,
  };
}

/** `User` response model. */
export function serializeUser(user: Dict) {
  const { nickname, photoId } = toPublicUser(user);
  return { id: user.id, name: user.name, email: user.email, roles: list(user.roles), nickname, photoId };
}

/** `Role` response model. */
export function serializeRole(role: Dict) {
  return { id: role.id, name: role.name, description: opt(role.description) };
}

/** `UserRef` response model. */
export function serializeUserRef(user: Dict) {
  const { id, name, nickname, photoId } = toPublicUser(user);
  return { id, name, nickname, photoId };
}

/** Ranking/organizer stats shown in the profile. */
export interface UserProfileInfo {
  rank: number | null;
  totalRanked: number;
  points: number;
  attendance: number;
  absences: number;
  organizations: number;
}

/** `GET /api/users/me` response model. */
export function serializeUserProfile(user: Dict, info: UserProfileInfo) {
  return {
    user: {
      id: user.id,
      fullName: user.name,
      email: user.email,
      photoId: opt(user.photoId),
      nickname: opt(user.nickname),
      roles: list(user.roles),
      info: {
        rank: info.rank,
        totalRanked: info.totalRanked,
        points: info.points,
        attendance: info.attendance,
        absences: info.absences,
        organizations: info.organizations,
      },
    },
  };
}
