import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useState } from 'react'
import { useForm, useWatch, type DefaultValues, type Resolver } from 'react-hook-form'
import { useUpdateProfile } from '@/api/profile'
import { useUpsertWeighIn } from '@/api/weighIns'
import { Field } from '@/components/Field'
import { NumberInput } from '@/components/NumberInput'
import { energyPreview } from '@/lib/calc/energy'
import { today } from '@/lib/dates'
import type { Profile } from '@/types/database'
import {
  ACTIVITY_LEVEL_OPTIONS,
  onboardingSchema,
  SEX_OPTIONS,
  settingsSchema,
  type ProfileFormValues,
} from './profileSchema'

type ProfileFormProps = {
  profile: Profile
  mode: 'onboarding' | 'settings'
  /** Weight used for the calorie preview in settings (latest weigh-in). */
  referenceWeightKg?: number | null
}

export function ProfileForm({ profile, mode, referenceWeightKg }: ProfileFormProps) {
  const isOnboarding = mode === 'onboarding'
  const updateProfile = useUpdateProfile()
  const upsertWeighIn = useUpsertWeighIn()
  const [saveError, setSaveError] = useState<string | null>(null)
  const [saved, setSaved] = useState(false)

  const defaultValues: DefaultValues<ProfileFormValues> = {
    display_name: profile.display_name ?? '',
    sex: profile.sex ?? undefined,
    birth_date: profile.birth_date ?? '',
    height_cm: profile.height_cm ?? undefined,
    activity_level: profile.activity_level,
    goal_weight_kg: profile.goal_weight_kg ?? undefined,
    daily_calorie_target: profile.daily_calorie_target ?? undefined,
  }

  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors, dirtyFields, isSubmitting },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(isOnboarding ? onboardingSchema : settingsSchema) as Resolver<ProfileFormValues>,
    defaultValues,
  })

  const values = useWatch({ control })
  const weightKg = isOnboarding ? values.weight_kg : (referenceWeightKg ?? profile.start_weight_kg ?? undefined)
  const preview = energyPreview({
    sex: values.sex,
    birthDate: values.birth_date,
    heightCm: values.height_cm,
    weightKg,
    goalKg: values.goal_weight_kg,
    level: values.activity_level,
  })
  const suggestedTarget = preview?.target

  // During onboarding the target follows the suggestion until the user edits it by hand.
  useEffect(() => {
    if (isOnboarding && suggestedTarget !== undefined && !dirtyFields.daily_calorie_target) {
      setValue('daily_calorie_target', suggestedTarget)
    }
  }, [isOnboarding, suggestedTarget, dirtyFields.daily_calorie_target, setValue])

  const onSubmit = handleSubmit(async (v) => {
    setSaveError(null)
    setSaved(false)
    try {
      const weight = v.weight_kg
      // Weigh-in first: it is idempotent for the day, so a retry after a profile failure is safe.
      if (isOnboarding && weight !== undefined) {
        await upsertWeighIn.mutateAsync({ date: today(), weightKg: weight })
      }
      await updateProfile.mutateAsync({
        display_name: v.display_name?.trim() || null,
        sex: v.sex,
        birth_date: v.birth_date,
        height_cm: v.height_cm,
        activity_level: v.activity_level,
        goal_weight_kg: v.goal_weight_kg,
        daily_calorie_target: v.daily_calorie_target,
        ...(isOnboarding && weight !== undefined ? { start_weight_kg: weight } : {}),
      })
      setSaved(true)
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : "L'enregistrement a échoué. Réessaie.")
    }
  })

  return (
    <form onSubmit={onSubmit} noValidate>
      <Field label="Prénom (facultatif)" error={errors.display_name?.message}>
        <input type="text" autoComplete="given-name" {...register('display_name')} />
      </Field>

      <Field label="Sexe" error={errors.sex?.message} hint="Utilisé uniquement pour estimer ton métabolisme.">
        <select {...register('sex')}>
          <option value="">Choisir…</option>
          {SEX_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      </Field>

      <Field label="Date de naissance" error={errors.birth_date?.message}>
        <input type="date" autoComplete="bday" {...register('birth_date')} />
      </Field>

      <Field label="Taille (cm)" error={errors.height_cm?.message}>
        <NumberInput {...register('height_cm', { valueAsNumber: true })} />
      </Field>

      <Field label="Niveau d'activité" error={errors.activity_level?.message}>
        <select {...register('activity_level')}>
          {ACTIVITY_LEVEL_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      </Field>

      {isOnboarding && (
        <Field
          label="Poids actuel (kg)"
          error={errors.weight_kg?.message}
          hint="Il devient ton poids de départ et ta première pesée."
        >
          <NumberInput {...register('weight_kg', { valueAsNumber: true })} />
        </Field>
      )}

      <Field label="Poids objectif (kg)" error={errors.goal_weight_kg?.message}>
        <NumberInput {...register('goal_weight_kg', { valueAsNumber: true })} />
      </Field>

      {preview && (
        <section aria-live="polite">
          <h2>Estimation</h2>
          <ul>
            <li>Métabolisme de base : {preview.bmr} kcal/jour</li>
            <li>Dépense quotidienne estimée : {preview.tdee} kcal/jour</li>
            <li>Cible suggérée : {preview.target} kcal/jour</li>
          </ul>
          {!isOnboarding && values.daily_calorie_target !== preview.target && (
            <button
              type="button"
              onClick={() => setValue('daily_calorie_target', preview.target, { shouldDirty: true })}
            >
              Utiliser la cible suggérée
            </button>
          )}
        </section>
      )}

      <Field
        label="Cible calorique quotidienne (kcal)"
        error={errors.daily_calorie_target?.message}
        hint={isOnboarding ? 'Pré-remplie avec la suggestion, tu peux la modifier.' : undefined}
      >
        <NumberInput {...register('daily_calorie_target', { valueAsNumber: true })} />
      </Field>

      {saveError && (
        <p role="alert" className="error">
          {saveError}
        </p>
      )}
      {saved && <p role="status">Enregistré ✓</p>}

      <button type="submit" disabled={isSubmitting}>
        {isSubmitting ? 'Enregistrement…' : isOnboarding ? 'Commencer' : 'Enregistrer'}
      </button>
    </form>
  )
}
