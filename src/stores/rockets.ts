import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import {
  fetchRocketById as fetchRocketByIdApi,
  fetchSpaceXRockets,
} from '@/services/rocketApi'
import type {
  AsyncStatus,
  NewRocketInput,
  Rocket,
  RocketSourceFilter,
} from '@/types/rocket'

export const CUSTOM_ROCKETS_STORAGE_KEY = 'allo-spacex:custom-rockets'

function normalizeOptionalString (value: unknown): string | null {
  if (typeof value !== 'string') {
    return null
  }
  const trimmed = value.trim()
  return trimmed ? trimmed : null
}

function normalizeOptionalCost (value: unknown): number | null {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) {
    return null
  }
  return value
}

function isValidStoredRocket (item: unknown): item is Record<string, unknown> & { id: string; name: string } {
  if (typeof item !== 'object' || item === null) {
    return false
  }
  const candidate = item as Record<string, unknown>
  return (
    typeof candidate.id === 'string' &&
    candidate.id.trim().length > 0 &&
    typeof candidate.name === 'string' &&
    candidate.name.trim().length > 0
  )
}

function loadCustomRockets (): Rocket[] {
  try {
    const raw = localStorage.getItem(CUSTOM_ROCKETS_STORAGE_KEY)
    if (!raw) {
      return []
    }
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) {
      return []
    }
    return parsed
      .filter(isValidStoredRocket)
      .map(item => ({
        id: item.id,
        name: item.name.trim(),
        description: normalizeOptionalString(item.description),
        imageUrl: normalizeOptionalString(item.imageUrl),
        launchCost: normalizeOptionalCost(item.launchCost),
        country: normalizeOptionalString(item.country),
        firstFlight: normalizeOptionalString(item.firstFlight),
        isCustom: true,
      }))
  } catch {
    return []
  }
}

function saveCustomRockets (rockets: Rocket[]): void {
  try {
    localStorage.setItem(CUSTOM_ROCKETS_STORAGE_KEY, JSON.stringify(rockets))
  } catch {
    // Ignore storage quota or privacy-mode errors so in-memory state keeps working
  }
}

function matchesSearchQuery (rocket: Rocket, query: string): boolean {
  const normalized = query.trim().toLowerCase()
  if (!normalized) {
    return true
  }
  const inName = rocket.name.toLowerCase().includes(normalized)
  const inDescription = (rocket.description ?? '').toLowerCase().includes(normalized)
  return inName || inDescription
}

export const useRocketsStore = defineStore('rockets', () => {
  const apiRockets = ref<Rocket[]>([])
  const customRockets = ref<Rocket[]>(loadCustomRockets())

  const listStatus = ref<AsyncStatus>('idle')
  const listError = ref<string | null>(null)

  const detailRocket = ref<Rocket | null>(null)
  const detailStatus = ref<AsyncStatus>('idle')
  const detailError = ref<string | null>(null)

  const searchQuery = ref('')
  const sourceFilter = ref<RocketSourceFilter>('all')

  let detailRequestToken = 0

  const allRockets = computed<Rocket[]>(() => [
    ...customRockets.value,
    ...apiRockets.value,
  ])

  const filteredRockets = computed<Rocket[]>(() => {
    return allRockets.value.filter(rocket => {
      if (sourceFilter.value === 'api' && rocket.isCustom) {
        return false
      }
      if (sourceFilter.value === 'custom' && !rocket.isCustom) {
        return false
      }
      return matchesSearchQuery(rocket, searchQuery.value)
    })
  })

  function getRocketById (id: string): Rocket | null {
    const customMatch = customRockets.value.find(r => r.id === id)
    if (customMatch) {
      return customMatch
    }
    const apiMatch = apiRockets.value.find(r => r.id === id)
    if (apiMatch) {
      return apiMatch
    }
    if (detailRocket.value?.id === id) {
      return detailRocket.value
    }
    return null
  }

  async function fetchRockets (force = false): Promise<void> {
    if (!force && (listStatus.value === 'success' || listStatus.value === 'loading')) {
      return
    }

    listStatus.value = 'loading'
    listError.value = null

    try {
      apiRockets.value = await fetchSpaceXRockets()
      listStatus.value = 'success'
    } catch (error) {
      listError.value = error instanceof Error
        ? error.message
        : 'Unable to load SpaceX rockets. Please try again.'
      listStatus.value = 'error'
    }
  }

  async function fetchRocketById (id: string): Promise<void> {
    const token = ++detailRequestToken
    const cached = customRockets.value.find(r => r.id === id) ?? apiRockets.value.find(r => r.id === id)

    if (cached) {
      detailRocket.value = cached
      detailError.value = null
      detailStatus.value = 'success'
      return
    }

    if (id.startsWith('custom-')) {
      detailRocket.value = null
      detailError.value = 'Rocket not found.'
      detailStatus.value = 'error'
      return
    }

    detailStatus.value = 'loading'
    detailError.value = null
    detailRocket.value = null

    try {
      const rocket = await fetchRocketByIdApi(id)
      if (token !== detailRequestToken) {
        return
      }
      detailRocket.value = rocket
      detailStatus.value = 'success'
    } catch (error) {
      if (token !== detailRequestToken) {
        return
      }
      detailError.value = error instanceof Error
        ? error.message
        : 'Unable to load rocket details. Please try again.'
      detailStatus.value = 'error'
    }
  }

  function addRocket (input: NewRocketInput): Rocket {
    const newRocket: Rocket = {
      id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name: input.name.trim(),
      description: normalizeOptionalString(input.description),
      imageUrl: normalizeOptionalString(input.imageUrl),
      launchCost: normalizeOptionalCost(input.launchCost),
      country: normalizeOptionalString(input.country),
      firstFlight: normalizeOptionalString(input.firstFlight),
      isCustom: true,
    }

    customRockets.value = [newRocket, ...customRockets.value]
    saveCustomRockets(customRockets.value)

    if (sourceFilter.value === 'api') {
      sourceFilter.value = 'all'
    }
    if (searchQuery.value.trim() && !matchesSearchQuery(newRocket, searchQuery.value)) {
      searchQuery.value = ''
    }

    return newRocket
  }

  function resetFilters (): void {
    searchQuery.value = ''
    sourceFilter.value = 'all'
  }

  function clearDetail (): void {
    detailRequestToken++
    detailRocket.value = null
    detailStatus.value = 'idle'
    detailError.value = null
  }

  return {
    apiRockets,
    customRockets,
    listStatus,
    listError,
    detailRocket,
    detailStatus,
    detailError,
    searchQuery,
    sourceFilter,
    allRockets,
    filteredRockets,
    getRocketById,
    fetchRockets,
    fetchRocketById,
    addRocket,
    resetFilters,
    clearDetail,
  }
})
