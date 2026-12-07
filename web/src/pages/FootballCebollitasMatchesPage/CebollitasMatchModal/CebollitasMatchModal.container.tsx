import { useId } from 'react'
import { useController, useForm, useWatch } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'

import { es } from '../../../i18n/es'
import { useModalClose } from '../../../hooks/useModalClose'
import type { AvatarMember } from '../../../lib/avatars'
import { todayIso } from '../../../lib/calendar'
import { CANCHA_FORMATIONS } from '../../../lib/cebollitas'
import type { Cancha, CebollitasMatch, CebollitasMatchPayload, CebollitasWinner, User } from '../../../types'
import { CebollitasMatchModal } from './CebollitasMatchModal'

const resize = (arr: string[], n: number): string[] => {
  const out = arr.slice(0, n)
  while (out.length < n) out.push('')
  return out
}

const teamSchema = z.object({
  formation: z.string(),
  players: z.array(z.string()),
})

const schema = z
  .object({
    date: z
      .string()
      .min(1, { error: es.dateRequired })
      .refine((v) => Number(v.slice(0, 4)) === new Date().getFullYear(), { error: es.dateCurrentYearError })
      .refine((v) => v <= todayIso(), { error: es.dateFutureError }),
    cancha: z.number(),
    team1: teamSchema,
    team2: teamSchema,
    winner: z.enum(['team1', 'draw', 'team2']),
    figura: z.string(),
    organizerId: z.string().min(1, { error: es.organizerRequired }),
  })
  .superRefine((val, ctx) => {
    for (const key of ['team1', 'team2'] as const) {
      const players = val[key].players.map((p) => p.trim())
      if (players.length !== val.cancha) {
        ctx.addIssue({ code: 'custom', message: es.cebollitasPlayersRequired, path: [key, 'players'] })
      }
      // One issue per empty player, so the offending input is the one that gets marked and focused.
      players.forEach((player, index) => {
        if (!player) {
          ctx.addIssue({ code: 'custom', message: es.cebollitasPlayerRequired, path: [key, 'players', index] })
        }
      })
    }
  })

type FormValues = z.infer<typeof schema>

export type CebollitasMatchModalContainerProps = {
  organizers: User[]
  members: Map<string, AvatarMember>
  initial?: CebollitasMatch
  onClose: () => void
  onSubmit: (payload: CebollitasMatchPayload) => Promise<void>
}

export function CebollitasMatchModalContainer({
  organizers,
  members,
  initial,
  onClose,
  onSubmit,
}: CebollitasMatchModalContainerProps) {
  const titleId = useId()
  const playersErrorId = useId()
  const initCancha: Cancha = initial?.cancha ?? 5
  const currentYear = new Date().getFullYear()

  const { register, handleSubmit, control, setValue, getValues, formState } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      date: initial?.date.slice(0, 10) ?? '',
      cancha: initCancha,
      team1: initial?.team1 ?? { formation: CANCHA_FORMATIONS[initCancha][0], players: Array(initCancha).fill('') },
      team2: initial?.team2 ?? { formation: CANCHA_FORMATIONS[initCancha][0], players: Array(initCancha).fill('') },
      winner: initial?.winner ?? 'team1',
      figura: initial?.figura ?? '',
      organizerId: initial?.organizerId ?? '',
    },
  })

  // Registration order is the order react-hook-form looks for the first error to focus.
  const { field: date } = useController({ control, name: 'date' })
  const { field: organizer } = useController({ control, name: 'organizerId' })
  const { field: winner } = useController({ control, name: 'winner' })
  const figuraField = register('figura')
  const cancha = useWatch({ control, name: 'cancha' }) as Cancha
  const team1Formation = useWatch({ control, name: 'team1.formation' })
  const team2Formation = useWatch({ control, name: 'team2.formation' })

  const { isClosing, requestClose } = useModalClose(onClose)
  const { isSubmitting, errors, submitCount } = formState

  const handleRequestClose = () => {
    if (!isSubmitting) {
      requestClose()
    }
  }

  const onCanchaChange = (value: Cancha) => {
    if (value === cancha) {
      return
    }
    setValue('cancha', value)
    setValue('team1.formation', CANCHA_FORMATIONS[value][0])
    setValue('team2.formation', CANCHA_FORMATIONS[value][0])
    setValue('team1.players', resize(getValues('team1.players'), value))
    setValue('team2.players', resize(getValues('team2.players'), value))
  }

  const submit = handleSubmit(async (values) => {
    if (isClosing) {
      return
    }
    try {
      await onSubmit({
        date: values.date,
        cancha: values.cancha as Cancha,
        team1: { formation: values.team1.formation, players: values.team1.players.map((p) => p.trim()) },
        team2: { formation: values.team2.formation, players: values.team2.players.map((p) => p.trim()) },
        winner: values.winner,
        figura: values.figura.trim() || null,
        organizerId: values.organizerId,
      })
    } catch {
      // The page already reported the error; keep the form open to retry.
      return
    }
    requestClose()
  })

  const playerErrors = (team: 'team1' | 'team2') => errors[team]?.players as unknown as Array<unknown> | undefined
  const hasPlayersError = Boolean(errors.team1?.players || errors.team2?.players)

  return (
    <CebollitasMatchModal
      titleId={titleId}
      heading={initial ? es.editCebollitasMatch : es.createCebollitasMatch}
      isClosing={isClosing}
      isSubmitting={isSubmitting}
      onRequestClose={handleRequestClose}
      onSubmit={submit}
      shakeKey={submitCount}
      dateValue={date.value}
      onDateChange={date.onChange}
      onDateBlur={date.onBlur}
      dateTriggerRef={date.ref}
      dateMin={`${currentYear}-01-01`}
      dateMax={todayIso()}
      dateError={errors.date?.message}
      organizers={organizers}
      members={members}
      organizerId={organizer.value}
      onOrganizerChange={organizer.onChange}
      organizerError={errors.organizerId?.message}
      cancha={cancha}
      onCanchaChange={onCanchaChange}
      winner={winner.value as CebollitasWinner}
      onWinnerChange={winner.onChange}
      editor={{
        cancha,
        team1Formation,
        team2Formation,
        fieldFor: (team, index) => register(`${team}.players.${index}`),
        hasError: (team, index) => Boolean(playerErrors(team)?.[index]),
        onFormationChange: (team, formation) => setValue(`${team}.formation`, formation),
        errorId: playersErrorId,
        errorMessage: hasPlayersError ? es.cebollitasPlayersRequired : undefined,
        shakeKey: submitCount,
      }}
      figuraField={figuraField}
      figuraError={errors.figura?.message}
    />
  )
}
