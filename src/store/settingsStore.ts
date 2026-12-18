import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type FontSize = 'xs' | 's' | 'm' | 'l' | 'xl'

const SIZE_MAP: Record<FontSize, string> = {
  xs: '14px',
  s: '16px',
  m: '18px',
  l: '22px',
  xl: '26px',
}

export const FONT_SIZE_LABELS: Record<FontSize, string> = {
  xs: 'Siêu nhỏ',
  s: 'Nhỏ',
  m: 'Vừa',
  l: 'To',
  xl: 'Siêu to',
}

type State = {
  fontSize: FontSize
  setFontSize: (s: FontSize) => void
}

export const useSettings = create<State>()(
  persist(
    (set) => ({
      fontSize: 'm',
      setFontSize: (s) => {
        document.documentElement.style.setProperty('--font-size', SIZE_MAP[s])
        set({ fontSize: s })
      },
    }),
    { name: 'di-choi-settings-v2' }
  )
)
