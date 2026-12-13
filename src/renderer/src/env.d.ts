import type { AguaApi } from '../../preload'

declare global {
  interface Window {
    agua: AguaApi
  }
}

export {}
