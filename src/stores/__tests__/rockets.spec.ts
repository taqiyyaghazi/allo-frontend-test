import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import * as rocketApi from '@/services/rocketApi'
import { CUSTOM_ROCKETS_STORAGE_KEY, useRocketsStore } from '@/stores/rockets'
import type { Rocket } from '@/types/rocket'

const sampleApiRockets: Rocket[] = [
  {
    id: '164',
    name: 'Falcon 9 Block 5',
    description: 'Reusable orbital-class rocket by SpaceX.',
    imageUrl: 'https://example.com/f9.jpg',
    launchCost: 67000000,
    country: 'USA',
    firstFlight: '2018-05-11',
    isCustom: false,
  },
  {
    id: '161',
    name: 'Falcon Heavy',
    description: 'Super heavy-lift launch vehicle.',
    imageUrl: null,
    launchCost: 97000000,
    country: 'USA',
    firstFlight: '2018-02-06',
    isCustom: false,
  },
]

describe('useRocketsStore', () => {
  beforeEach(() => {
    localStorage.clear()
    setActivePinia(createPinia())
    vi.restoreAllMocks()
  })

  it('fetches SpaceX rockets, caches subsequent calls, and refetches when forced', async () => {
    const fetchSpy = vi
      .spyOn(rocketApi, 'fetchSpaceXRockets')
      .mockResolvedValue(sampleApiRockets)

    const store = useRocketsStore()
    await store.fetchRockets()

    expect(store.listStatus).toBe('success')
    expect(store.apiRockets).toHaveLength(2)
    expect(fetchSpy).toHaveBeenCalledTimes(1)

    await store.fetchRockets()
    expect(fetchSpy).toHaveBeenCalledTimes(1)

    await store.fetchRockets(true)
    expect(fetchSpy).toHaveBeenCalledTimes(2)
  })

  it('sets error state on fetch failure and recovers on retry', async () => {
    vi.spyOn(rocketApi, 'fetchSpaceXRockets')
      .mockRejectedValueOnce(new Error('Network down'))
      .mockResolvedValueOnce(sampleApiRockets)

    const store = useRocketsStore()
    await store.fetchRockets()

    expect(store.listStatus).toBe('error')
    expect(store.listError).toBe('Network down')

    await store.fetchRockets(true)
    expect(store.listStatus).toBe('success')
    expect(store.listError).toBeNull()
    expect(store.apiRockets).toHaveLength(2)
  })

  it('filters rockets by case-insensitive searchQuery across name and description combined with sourceFilter', async () => {
    vi.spyOn(rocketApi, 'fetchSpaceXRockets').mockResolvedValue(sampleApiRockets)
    const store = useRocketsStore()
    await store.fetchRockets()

    store.addRocket({
      name: 'Allo Explorer',
      description: 'Custom reusable demonstrator.',
    })

    store.searchQuery = 'reusable'
    expect(store.filteredRockets.map(r => r.name)).toEqual(['Allo Explorer', 'Falcon 9 Block 5'])

    store.sourceFilter = 'custom'
    expect(store.filteredRockets.map(r => r.name)).toEqual(['Allo Explorer'])

    store.sourceFilter = 'api'
    expect(store.filteredRockets.map(r => r.name)).toEqual(['Falcon 9 Block 5'])

    store.resetFilters()
    expect(store.filteredRockets).toHaveLength(3)
  })

  it('prepends added custom rocket, persists to localStorage, and resets hiding filters', async () => {
    vi.spyOn(rocketApi, 'fetchSpaceXRockets').mockResolvedValue(sampleApiRockets)
    const store = useRocketsStore()
    await store.fetchRockets()

    store.sourceFilter = 'api'
    store.searchQuery = 'heavy'

    const created = store.addRocket({
      name: 'Nusantara 1',
      description: 'Experimental rocket',
      imageUrl: '   ',
      launchCost: null,
      country: 'IDN',
      firstFlight: '',
    })

    expect(created.id.startsWith('custom-')).toBe(true)
    expect(created.isCustom).toBe(true)
    expect(created.imageUrl).toBeNull()
    expect(created.firstFlight).toBeNull()
    expect(store.allRockets[0]?.id).toBe(created.id)
    expect(store.sourceFilter).toBe('all')
    expect(store.searchQuery).toBe('')

    const persisted = JSON.parse(localStorage.getItem(CUSTOM_ROCKETS_STORAGE_KEY) || '[]') as Rocket[]
    expect(persisted).toHaveLength(1)
    expect(persisted[0]?.id).toBe(created.id)
  })

  it('recovers cleanly from corrupted localStorage and storage write errors', () => {
    localStorage.setItem(CUSTOM_ROCKETS_STORAGE_KEY, '{not-valid-json')
    const store = useRocketsStore()
    expect(store.customRockets).toEqual([])

    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('Quota exceeded', 'QuotaExceededError')
    })

    expect(() =>
      store.addRocket({
        name: 'Resilient Rocket',
        description: 'Works even when storage is full.',
      }),
    ).not.toThrow()
    expect(store.customRockets).toHaveLength(1)
  })

  it('resolves detail from store cache or custom rockets without hitting API, and guards missing custom IDs', async () => {
    vi.spyOn(rocketApi, 'fetchSpaceXRockets').mockResolvedValue(sampleApiRockets)
    const detailSpy = vi.spyOn(rocketApi, 'fetchRocketById')

    const store = useRocketsStore()
    await store.fetchRockets()
    const custom = store.addRocket({
      name: 'Custom One',
      description: 'Local rocket',
    })

    await store.fetchRocketById(custom.id)
    expect(store.detailStatus).toBe('success')
    expect(store.detailRocket?.id).toBe(custom.id)
    expect(detailSpy).not.toHaveBeenCalled()

    await store.fetchRocketById('164')
    expect(store.detailStatus).toBe('success')
    expect(store.detailRocket?.name).toBe('Falcon 9 Block 5')
    expect(detailSpy).not.toHaveBeenCalled()

    await store.fetchRocketById('custom-does-not-exist')
    expect(store.detailStatus).toBe('error')
    expect(store.detailError).toBe('Rocket not found.')
    expect(detailSpy).not.toHaveBeenCalled()
  })

  it('falls back to API fetchRocketById for uncached API rocket IDs', async () => {
    const detailSpy = vi
      .spyOn(rocketApi, 'fetchRocketById')
      .mockResolvedValue(sampleApiRockets[0]!)

    const store = useRocketsStore()
    await store.fetchRocketById('164')

    expect(detailSpy).toHaveBeenCalledWith('164')
    expect(store.detailStatus).toBe('success')
    expect(store.detailRocket?.name).toBe('Falcon 9 Block 5')
  })
})
