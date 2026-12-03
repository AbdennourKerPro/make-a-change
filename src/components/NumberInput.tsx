import type { ComponentProps } from 'react'

/** Numeric text input with a decimal keyboard on mobile; works with react-hook-form `register` (`valueAsNumber`). */
export function NumberInput(props: Omit<ComponentProps<'input'>, 'type'>) {
  return <input type="number" inputMode="decimal" step="any" {...props} />
}
