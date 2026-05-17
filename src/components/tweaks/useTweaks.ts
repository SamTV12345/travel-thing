import { useCallback, useEffect, useState } from 'react'

// Single source of truth for tweak values. Persists to localStorage so
// the user's styling survives reloads.
export type SetTweak<T> = {
  <K extends keyof T>(key: K, value: T[K]): void
  (edits: Partial<T>): void
}

export function useTweaks<T extends Record<string, unknown>>(
  defaults: T,
  storageKey: string,
): [T, SetTweak<T>] {
  const [values, setValues] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(storageKey)
      if (!raw) return defaults
      const parsed = JSON.parse(raw) as Partial<T>
      return { ...defaults, ...parsed }
    } catch {
      return defaults
    }
  })

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(values))
    } catch {
      // ignore quota errors
    }
  }, [storageKey, values])

  const setTweak = useCallback(
    ((keyOrEdits: keyof T | Partial<T>, val?: unknown) => {
      const edits: Partial<T> =
        typeof keyOrEdits === 'object' && keyOrEdits !== null
          ? (keyOrEdits as Partial<T>)
          : ({ [keyOrEdits as keyof T]: val } as Partial<T>)
      setValues((prev) => ({ ...prev, ...edits }))
    }) as SetTweak<T>,
    [],
  )

  return [values, setTweak]
}
