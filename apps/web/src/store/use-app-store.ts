import { create } from 'zustand'

interface AppState {
  // API Status
  apiStatus: 'online' | 'offline' | 'checking'
  sipStatus: 'registered' | 'unregistered' | 'checking'
  
  // User
  user: {
    id: string
    email: string
    role: 'admin' | 'rop' | 'manager'
    displayName: string
    sipExtension?: string
  } | null
  
  // Theme
  theme: 'light' | 'dark'
  
  // Actions
  setApiStatus: (status: 'online' | 'offline' | 'checking') => void
  setSipStatus: (status: 'registered' | 'unregistered' | 'checking') => void
  setUser: (user: AppState['user']) => void
  setTheme: (theme: 'light' | 'dark') => void
  checkApiHealth: () => Promise<void>
  checkSipStatus: () => Promise<void>
}

export const useAppStore = create<AppState>((set, get) => ({
  // Initial state
  apiStatus: 'checking',
  sipStatus: 'checking',
  user: null,
  theme: 'light',
  
  // Actions
  setApiStatus: (status) => set({ apiStatus: status }),
  setSipStatus: (status) => set({ sipStatus: status }),
  setUser: (user) => set({ user }),
  setTheme: (theme) => set({ theme }),
  
  checkApiHealth: async () => {
    set({ apiStatus: 'checking' })
    try {
      const response = await fetch('/api/health')
      if (response.ok) {
        set({ apiStatus: 'online' })
      } else {
        set({ apiStatus: 'offline' })
      }
    } catch (error) {
      set({ apiStatus: 'offline' })
    }
  },
  
  checkSipStatus: async () => {
    set({ sipStatus: 'checking' })
    // TODO: Implement SIP status check
    set({ sipStatus: 'unregistered' })
  },
}))

// Auto-check API health every 30 seconds
if (typeof window !== 'undefined') {
  setInterval(() => {
    useAppStore.getState().checkApiHealth()
  }, 30000)
}
