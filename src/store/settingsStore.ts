import { create } from 'zustand'
import { persist } from 'zustand/middleware'

type FontSize = 'small' | 'medium' | 'large'

const SIZE_MAP: Record<FontSize, string> = {
  small: '16px',
  medium: '18px',
  large: '22px',
}

type State = {
  fontSize: FontSize
  setFontSize: (s: FontSize) => void
}

export const useSettings = create<State>()(
  persist(
    (set) => ({
      fontSize: 'medium',
      setFontSize: (s) => {
        document.documentElement.style.setProperty('--font-size', SIZE_MAP[s])
        set({ fontSize: s })
      },
    }),
    { name: 'di-choi-settings' }
  )
)
