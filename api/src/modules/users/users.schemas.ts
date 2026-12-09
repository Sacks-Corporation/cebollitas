import { list, opt } from '../../common/serialize';
import { Dict } from '../../persistence/data-store.service';

/** `User` response model. */
export function serializeUser(user: Dict) {
  return { id: user.id, name: user.name, email: user.email, roles: list(user.roles) };
}

/** `Role` response model. */
export function serializeRole(role: Dict) {
  return { id: role.id, name: role.name, description: opt(role.description) };
}

/** `UserRef` response model. */
export function serializeUserRef(user: Dict) {
  return { id: user.id, name: user.name };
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
