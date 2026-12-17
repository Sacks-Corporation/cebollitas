import { useId } from 'react'
import { useController, useForm, useWatch } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'

import { es } from '../../../i18n/es'
import { useModalClose } from '../../../hooks/useModalClose'
import { memberFor, type AvatarMember } from '../../../lib/avatars'
import { todayIso } from '../../../lib/calendar'
import { MATCH_RESULT_STYLES } from '../../../lib/matches'
import type { Match, MatchResult, User } from '../../../types'
import { MatchModal } from './MatchModal'

const STADIUM_MAX = 200

const schema = z.object({
  result: z.enum(['win', 'draw', 'loss'], { error: es.resultRequired }),
  // Kept as a string so an empty field is reported instead of silently becoming 0.
  goals: z
    .string()
    .trim()
    .min(1, { error: es.goalsRequired })
    .refine((value) => /^\d+$/.test(value), { error: es.goalsRequired }),
  stadium: z.string().trim().min(1, { error: es.stadiumRequired }).max(STADIUM_MAX, { error: es.stadiumTooLong }),
  date: z
    .string()
    .min(1, { error: es.dateRequired })
    .refine((value) => Number(value.slice(0, 4)) === new Date().getFullYear(), { error: es.dateCurrentYearError })
    .refine((value) => value <= todayIso(), { error: es.dateFutureError }),
  userId: z.string(),
})

type FormValues = z.infer<typeof schema>

export type MatchSubmitValues = {
  result: MatchResult
  goals: number
  stadium: string
  date: string
  userId: string | null
}

type Props = {
  players: User[]
  members: Map<string, AvatarMember>
  isAdmin: boolean
  initial?: Match
  onClose: () => void
  onSubmit: (values: MatchSubmitValues) => Promise<void>
}

export function MatchModalContainer({ players, members, isAdmin, initial, onClose, onSubmit }: Props) {
  const titleId = useId()
  const isEdit = Boolean(initial)
  // Admin picks the player only when creating; on edit the owner is fixed.
  const showPlayerPicker = isAdmin && !isEdit
  const currentYear = new Date().getFullYear()

  const { register, handleSubmit, control, formState } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: initial
      ? {
          result: initial.result,
          goals: String(initial.goals ?? 0),
          stadium: initial.stadium ?? '',
          date: initial.date.slice(0, 10),
          userId: initial.userId,
        }
      : { result: 'win', goals: '', stadium: '', date: '', userId: '' },
  })
  // Registration order is the order react-hook-form looks for the first error to focus: keep it as on screen.
  const { field: player } = useController({ control, name: 'userId' })
  const resultField = register('result')
  const { field: date } = useController({ control, name: 'date' })
  const goalsField = register('goals')
  const stadiumField = register('stadium')
  const result = useWatch({ control, name: 'result' })

  const { isClosing, requestClose } = useModalClose(onClose)
  const { isSubmitting, errors, submitCount } = formState

  const handleRequestClose = () => {
    if (!isSubmitting) {
      requestClose()
    }
  }

  const submit = handleSubmit(async (values) => {
    if (isClosing) {
      return
    }
    try {
      await onSubmit({
        result: values.result,
        goals: Number(values.goals),
        stadium: values.stadium,
        date: values.date,
        userId: showPlayerPicker && values.userId !== '' ? values.userId : null,
      })
    } catch {
      // The page already reported the error; keep the form open to retry.
      return
    }
    requestClose()
  })

  const owner = initial ? memberFor(members, initial.userId, initial.playerName, initial.nickname) : null
  const lockedResult = initial ? MATCH_RESULT_STYLES[initial.result] : null

  return (
    <MatchModal
      titleId={titleId}
      heading={isEdit ? es.editMatch : es.createMatch}
      isClosing={isClosing}
      isSubmitting={isSubmitting}
      onRequestClose={handleRequestClose}
      onSubmit={submit}
      fields={{ result: resultField, goals: goalsField, stadium: stadiumField }}
      errors={{ date: errors.date?.message, goals: errors.goals?.message, stadium: errors.stadium?.message }}
      shakeKey={submitCount}
      showPlayerPicker={showPlayerPicker}
      players={players}
      members={members}
      playerId={player.value}
      onPlayerChange={player.onChange}
      result={result}
      locked={
        owner && lockedResult
          ? {
              name: owner.displayName,
              photoUrl: owner.photoUrl,
              initials: owner.initials,
              toneClass: owner.toneClass,
              resultLabel: lockedResult.label,
              resultClass: lockedResult.chip,
            }
          : null
      }
      dateValue={date.value}
      onDateChange={date.onChange}
      onDateBlur={date.onBlur}
      dateTriggerRef={date.ref}
      dateMin={`${currentYear}-01-01`}
      dateMax={todayIso()}
    />
  )
}
