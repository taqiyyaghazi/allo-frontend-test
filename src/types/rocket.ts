export interface ApiLauncherManufacturer {
  id?: number
  name?: string | null
  country_code?: string | null
}

export interface ApiLauncherConfig {
  id: number
  name: string
  full_name: string | null
  description: string | null
  image_url: string | null
  launch_cost: number | string | null
  maiden_flight: string | null
  manufacturer: ApiLauncherManufacturer | null
}

export interface ApiLauncherListResponse {
  count: number
  next: string | null
  previous: string | null
  results: ApiLauncherConfig[]
}

export interface Rocket {
  id: string
  name: string
  description: string | null
  imageUrl: string | null
  launchCost: number | null
  country: string | null
  firstFlight: string | null
  isCustom: boolean
}

export interface NewRocketInput {
  name: string
  description: string
  imageUrl?: string
  launchCost?: number | null
  country?: string
  firstFlight?: string
}

export type RocketSourceFilter = 'all' | 'api' | 'custom'

export type AsyncStatus = 'idle' | 'loading' | 'success' | 'error'
