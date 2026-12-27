import { useMemo, useState } from 'react'

import { es } from '../../i18n/es'
import { useAuth } from '../../contexts/AuthContext'
import { useToast } from '../../contexts/ToastContext'
import { useYear } from '../../contexts/YearContext'
import { useCreateMatch, useDeleteMatch, useMatches, useUpdateMatch } from '../../hooks/useMatches'
import { useUsers } from '../../hooks/useUsers'
import { buildMemberMap, displayNameOf, memberFor } from '../../lib/avatars'
import { formatDisplay } from '../../lib/calendar'
import { MATCH_RESULTS, MATCH_RESULT_STYLES } from '../../lib/matches'
import { isPastRecord } from '../../lib/year'
import type { Match, MatchResult } from '../../types'
import { ConfirmDialog } from '../../components/ConfirmDialog'
import { FootballMatchesPage, type FilterView, type MatchRow } from './FootballMatchesPage'
import { MatchModal, type MatchSubmitValues } from './MatchModal'

type SortDir = 'asc' | 'desc'

const RESULT_OPTIONS = [
  { value: '', label: es.filterAll },
  ...MATCH_RESULTS.map((value) => ({ value, label: MATCH_RESULT_STYLES[value].label })),
]

const SORT_OPTIONS = [
  { value: 'desc', label: es.sortDateDesc },
  { value: 'asc', label: es.sortDateAsc },
]

export function FootballMatchesPageContainer() {
  const { user, isAdmin } = useAuth()
  const { showToast } = useToast()
  const { selectedYear, isPastYear } = useYear()
  const { data: matches = [], isLoading: matchesLoading } = useMatches()
  const { data: users = [], isLoading: usersLoading } = useUsers()

  const createMatch = useCreateMatch()
  const updateMatch = useUpdateMatch()
  const deleteMatch = useDeleteMatch()

  const [playerId, setPlayerId] = useState('')
  const [result, setResult] = useState<'' | MatchResult>('')
  const [sortDir, setSortDir] = useState<SortDir>('desc')
  const [showModal, setShowModal] = useState(false)
  // Kept after closing so the modal keeps its content during the exit animation.
  const [editing, setEditing] = useState<Match | undefined>()
  const [deleting, setDeleting] = useState<Match | null>(null)

  const members = useMemo(() => buildMemberMap(users), [users])

  // Player options list every user with the FUTBOL role (even those without
  // matches yet), sorted by name. Reused by the filter and the admin picker.
  const futbolPlayers = useMemo(
    () =>
      users
        .filter((member) => member.roles.includes('FUTBOL'))
        .sort((a, b) => displayNameOf(a).localeCompare(displayNameOf(b))),
    [users],
  )

  const rows: MatchRow[] = useMemo(() => {
    // filter() returns a new array, so sorting it does not touch the cached query data.
    const visible = matches
      .filter((match) => (!playerId || match.userId === playerId) && (!result || match.result === result))
      .sort((a, b) => (sortDir === 'asc' ? a.date.localeCompare(b.date) : b.date.localeCompare(a.date)))
    return visible.map((match) => {
      const member = memberFor(members, match.userId, match.playerName, match.nickname)
      const style = MATCH_RESULT_STYLES[match.result]
      return {
        match,
        displayName: member.displayName,
        photoUrl: member.photoUrl,
        initials: member.initials,
        toneClass: member.toneClass,
        dateLabel: formatDisplay(match.date),
        resultLabel: style.label,
        resultClass: style.chip,
        goals: match.goals ?? 0,
        stadium: match.stadium,
        canManage: !isPastRecord(match.date) && (isAdmin || match.userId === user?.id),
      }
    })
  }, [matches, members, playerId, result, sortDir, isAdmin, user?.id])

  // Over all matches, not the filtered ones, so the table does not change shape with the filters.
  const showActions = matches.some((match) => !isPastRecord(match.date) && (isAdmin || match.userId === user?.id))

  const filters: FilterView[] = [
    {
      key: 'player',
      label: es.matchPlayer,
      value: playerId,
      options: [{ value: '', label: es.filterAll }, ...futbolPlayers.map((p) => ({ value: p.id, label: displayNameOf(p) }))],
      onChange: setPlayerId,
    },
    {
      key: 'result',
      label: es.matchResult,
      value: result,
      options: RESULT_OPTIONS,
      onChange: (value) => setResult(value as '' | MatchResult),
    },
    {
      key: 'sort',
      label: es.matchSort,
      value: sortDir,
      options: SORT_OPTIONS,
      onChange: (value) => setSortDir(value as SortDir),
    },
  ]

  const handleSubmit = async (values: MatchSubmitValues) => {
    try {
      if (editing) {
        await updateMatch.mutateAsync({
          id: editing.id,
          payload: { goals: values.goals, stadium: values.stadium, date: values.date },
        })
        showToast(es.matchUpdatedSuccess, 'success')
      } else {
        await createMatch.mutateAsync({
          result: values.result,
          goals: values.goals,
          stadium: values.stadium,
          date: values.date,
          userId: values.userId,
        })
        showToast(es.matchCreatedSuccess, 'success')
      }
    } catch (err) {
      showToast(es.matchSaveError, 'error')
      throw err
    }
  }

  return (
    <>
      <FootballMatchesPage
        isLoading={matchesLoading || usersLoading}
        isEmpty={matches.length === 0}
        filters={filters}
        rows={rows}
        showActions={showActions}
        canCreate={!isPastYear}
        emptyMessage={isPastYear ? es.matchesEmptyPast.replace('{year}', String(selectedYear)) : es.matchesEmpty}
        onCreate={() => {
          setEditing(undefined)
          setShowModal(true)
        }}
        onEdit={(match) => {
          setEditing(match)
          setShowModal(true)
        }}
        onDelete={setDeleting}
      />

      {showModal ? (
        <MatchModal
          players={futbolPlayers}
          members={members}
          isAdmin={isAdmin}
          initial={editing}
          onClose={() => setShowModal(false)}
          onSubmit={handleSubmit}
        />
      ) : null}

      {deleting ? (
        <ConfirmDialog
          title={es.deleteMatchTitle}
          message={`${es.deleteMatchConfirm}\n\n${memberFor(members, deleting.userId, deleting.playerName, deleting.nickname).displayName} · ${formatDisplay(deleting.date)}`}
          confirmLabel={es.deleteAction}
          pendingLabel={es.deletingMatch}
          danger
          isPending={deleteMatch.isPending}
          onCancel={() => setDeleting(null)}
          onConfirm={async () => {
            try {
              await deleteMatch.mutateAsync(deleting.id)
              showToast(es.matchDeletedSuccess, 'success')
              setDeleting(null)
            } catch {
              showToast(es.matchDeleteError, 'error')
            }
          }}
        />
      ) : null}
    </>
  )
}
