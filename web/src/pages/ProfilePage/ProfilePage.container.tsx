import { useMemo, useState } from 'react'

import { es } from '../../i18n/es'
import { useYear } from '../../contexts/YearContext'
import { useMe } from '../../hooks/useAuth'
import { ProfileEditModal } from './ProfileEditModal'
import { useMyEvents } from '../../hooks/useEvents'
import { useUsers } from '../../hooks/useUsers'
import { AVATAR_STYLES, buildMemberMap, displayNameOf, initialsOf } from '../../lib/avatars'
import type { Event } from '../../types'
import { EventDetailModal } from '../../components/EventDetailModal'
import { MonthlyEventDetailModal } from '../../components/MonthlyEventDetailModal'
import { MonthlyVoteModal } from '../../components/MonthlyVoteModal'
import { ProfilePage, type StatView } from './ProfilePage'

// Used when the user is not in the users list yet (peach tone, like the design).
const FALLBACK_TONE = AVATAR_STYLES[6]

export function ProfilePageContainer() {
  const { selectedYear, isPastYear } = useYear()
  const meQuery = useMe(true, { keepPrevious: true })
  const eventsQuery = useMyEvents()
  const { data: users = [] } = useUsers()

  const [isEventsOpen, setIsEventsOpen] = useState(true)
  const [detailsEvent, setDetailsEvent] = useState<Event | null>(null)
  const [monthlyEvent, setMonthlyEvent] = useState<Event | null>(null)
  const [votingEvent, setVotingEvent] = useState<Event | null>(null)
  const [isProfileEditOpen, setIsProfileEditOpen] = useState(false)

  const members = useMemo(() => buildMemberMap(users), [users])
  const profile = meQuery.data?.user

  const stats: StatView[] = useMemo(() => {
    if (!profile) return []
    const { info } = profile
    const views: StatView[] = [
      {
        key: 'position',
        label: es.profilePosition,
        value: info.rank === null ? '—' : `#${info.rank}`,
        caption: es.profilePositionOf.replace('{total}', String(info.totalRanked)),
      },
      {
        key: 'points',
        label: es.profilePoints,
        value: String(info.points),
        caption: es.profileSeason.replace('{year}', String(selectedYear)),
      },
      {
        key: 'attendance',
        label: es.profileAttendance,
        // The API already rounds attendance to a whole number (design: "92%").
        value: `${info.attendance}%`,
        caption: (info.absences === 1 ? es.profileAbsencesOne : es.profileAbsences).replace(
          '{count}',
          String(info.absences),
        ),
      },
      {
        key: 'organized',
        label: es.profileOrganized,
        value: String(info.organizations),
        caption: info.organizations === 1 ? es.profileEventUnit : es.profileEventsUnit,
      },
    ]
    // While another year loads, the numbers on hand belong to the previous one.
    return meQuery.isPlaceholderData ? views.map((view) => ({ ...view, value: es.noValue, caption: es.loading })) : views
  }, [profile, selectedYear, meQuery.isPlaceholderData])

  const handleOpen = (event: Event) => {
    if (event.eventType === 'monthly_event') {
      setMonthlyEvent(event)
    } else {
      setDetailsEvent(event)
    }
  }

  return (
    <>
      <ProfilePage
        isLoading={meQuery.isLoading}
        isError={meQuery.isError || (!meQuery.isLoading && !profile)}
        name={profile?.fullName ?? ''}
        email={profile?.email ?? ''}
        nickname={profile?.nickname?.trim() || null}
        photoId={profile?.photoId ?? null}
        initials={profile ? initialsOf(displayNameOf({ name: profile.fullName, nickname: profile.nickname })) : ''}
        toneClass={(profile && members.get(profile.id)?.toneClass) || FALLBACK_TONE}
        roles={profile?.roles ?? []}
        stats={stats}
        events={eventsQuery.data ?? []}
        eventsLoading={eventsQuery.isLoading}
        eventsError={eventsQuery.isError}
        noEventsMessage={isPastYear ? es.profileNoEventsPast.replace('{year}', String(selectedYear)) : es.profileNoEvents}
        members={members}
        isEventsOpen={isEventsOpen}
        onToggleEvents={() => setIsEventsOpen((open) => !open)}
        onOpenEvent={handleOpen}
        onEditProfile={() => setIsProfileEditOpen(true)}
      />

      {isProfileEditOpen && profile ? (
        <ProfileEditModal
          nickname={profile.nickname}
          photoId={profile.photoId}
          onClose={() => setIsProfileEditOpen(false)}
        />
      ) : null}

      {detailsEvent ? (
        <EventDetailModal eventId={detailsEvent.id} users={users} onClose={() => setDetailsEvent(null)} />
      ) : null}

      {monthlyEvent ? (
        <MonthlyEventDetailModal
          event={monthlyEvent}
          users={users}
          onClose={() => setMonthlyEvent(null)}
          onVote={(event) => {
            // One handler, one render: the detail unmounts as the vote modal mounts.
            setMonthlyEvent(null)
            setVotingEvent(event)
          }}
        />
      ) : null}

      {votingEvent ? <MonthlyVoteModal event={votingEvent} onClose={() => setVotingEvent(null)} /> : null}
    </>
  )
}
