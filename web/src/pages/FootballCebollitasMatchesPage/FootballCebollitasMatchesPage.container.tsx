import { useMemo, useState } from 'react'

import { es } from '../../i18n/es'
import { useAuth } from '../../contexts/AuthContext'
import { useToast } from '../../contexts/ToastContext'
import { useYear } from '../../contexts/YearContext'
import {
  useCebollitasMatches,
  useCreateCebollitasMatch,
  useDeleteCebollitasMatch,
  useUpdateCebollitasMatch,
} from '../../hooks/useCebollitasMatches'
import { useUsers } from '../../hooks/useUsers'
import { buildMemberMap, displayNameOf } from '../../lib/avatars'
import { formatDisplay, parseIso } from '../../lib/calendar'
import { CEBOLLITAS_WINNER_STYLES } from '../../lib/cebollitas'
import { isPastRecord } from '../../lib/year'
import type { CebollitasMatch, CebollitasMatchPayload } from '../../types'
import { ConfirmDialog } from '../../components/ConfirmDialog'
import { CebollitasMatchDetailModal } from './CebollitasMatchDetailModal'
import { CebollitasMatchModal } from './CebollitasMatchModal'
import { FootballCebollitasMatchesPage, type CebollitasMatchRow, type TeamPanel } from './FootballCebollitasMatchesPage'

const PANEL_WIN = 'border-panel-win-border bg-panel-win-bg'
const PANEL_DRAW = 'border-panel-draw-border bg-panel-draw-bg'
const PANEL_NEUTRAL = 'border-app-border-soft bg-app-hover'

export function FootballCebollitasMatchesPageContainer() {
  const { user, isAdmin } = useAuth()
  const { showToast } = useToast()
  const { selectedYear, isPastYear } = useYear()
  const { data: matches = [], isLoading: matchesLoading } = useCebollitasMatches()
  const { data: users = [], isLoading: usersLoading } = useUsers()

  const createMatch = useCreateCebollitasMatch()
  const updateMatch = useUpdateCebollitasMatch()
  const deleteMatch = useDeleteCebollitasMatch()

  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState<CebollitasMatch | undefined>()
  const [detail, setDetail] = useState<CebollitasMatch | null>(null)
  const [deleting, setDeleting] = useState<CebollitasMatch | null>(null)

  const members = useMemo(() => buildMemberMap(users), [users])
  const organizers = useMemo(
    () => users.filter((u) => u.roles.includes('FUTBOL')).sort((a, b) => displayNameOf(a).localeCompare(displayNameOf(b))),
    [users],
  )

  const rows = useMemo<CebollitasMatchRow[]>(
    () =>
      matches.map((match) => {
        const date = parseIso(match.date.slice(0, 10))
        const winner = CEBOLLITAS_WINNER_STYLES[match.winner]
        const panelFor = (team: 'team1' | 'team2'): TeamPanel => {
          const isWinner = match.winner === team
          return {
            key: team,
            title: team === 'team1' ? es.team1 : es.team2,
            formation: match[team].formation,
            players: match[team].players,
            isWinner,
            panelClass: match.winner === 'draw' ? PANEL_DRAW : isWinner ? PANEL_WIN : PANEL_NEUTRAL,
          }
        }
        return {
          match,
          organizerLabel: displayNameOf({ name: match.organizerName, nickname: match.organizerNickname }),
          day: date ? String(date.day) : '',
          monthLabel: date ? es.monthsShort[date.month - 1] : '',
          openLabel: es.cebollitasOpenDetail.replace('{date}', formatDisplay(match.date.slice(0, 10))),
          winnerLabel: winner.label,
          winnerClass: winner.chip,
          canchaLabel: es.canchaOption.replace('{n}', String(match.cancha)),
          panels: [panelFor('team1'), panelFor('team2')],
          canManage: !isPastRecord(match.date) && (isAdmin || match.creatorId === user?.id),
        }
      }),
    [matches, isAdmin, user?.id],
  )

  const handleSubmit = async (payload: CebollitasMatchPayload) => {
    try {
      if (editing) {
        await updateMatch.mutateAsync({ id: editing.id, payload })
        showToast(es.cebollitasUpdatedSuccess, 'success')
      } else {
        await createMatch.mutateAsync(payload)
        showToast(es.cebollitasCreatedSuccess, 'success')
      }
    } catch (err) {
      showToast(es.cebollitasSaveError, 'error')
      throw err
    }
  }

  return (
    <>
      <FootballCebollitasMatchesPage
        isLoading={matchesLoading || usersLoading}
        rows={rows}
        canCreate={!isPastYear}
        emptyMessage={isPastYear ? es.cebollitasEmptyPast.replace('{year}', String(selectedYear)) : es.cebollitasEmpty}
        onCreate={() => {
          setEditing(undefined)
          setShowModal(true)
        }}
        onOpen={setDetail}
        onEdit={(match) => {
          setEditing(match)
          setShowModal(true)
        }}
        onDelete={setDeleting}
      />

      {showModal ? (
        <CebollitasMatchModal
          organizers={organizers}
          members={members}
          initial={editing}
          onClose={() => setShowModal(false)}
          onSubmit={handleSubmit}
        />
      ) : null}

      {detail ? <CebollitasMatchDetailModal match={detail} onClose={() => setDetail(null)} /> : null}

      {deleting ? (
        <ConfirmDialog
          title={es.deleteCebollitasTitle}
          message={`${es.deleteCebollitasConfirm}\n\n${formatDisplay(deleting.date.slice(0, 10))} · ${es.canchaOption.replace('{n}', String(deleting.cancha))}`}
          confirmLabel={es.deleteAction}
          pendingLabel={es.deletingMatch}
          danger
          isPending={deleteMatch.isPending}
          onCancel={() => setDeleting(null)}
          onConfirm={async () => {
            try {
              await deleteMatch.mutateAsync(deleting.id)
              showToast(es.cebollitasDeletedSuccess, 'success')
              setDeleting(null)
            } catch {
              showToast(es.cebollitasDeleteError, 'error')
            }
          }}
        />
      ) : null}
    </>
  )
}
