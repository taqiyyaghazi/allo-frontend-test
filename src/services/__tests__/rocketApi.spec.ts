import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  fetchRocketById,
  fetchSpaceXRockets,
  mapApiLauncherToRocket,
  RocketApiError,
} from '@/services/rocketApi'
import type { ApiLauncherConfig } from '@/types/rocket'

describe('rocketApi', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('maps complete API v2.2.0 launcher config to Rocket domain model', () => {
    const dto: ApiLauncherConfig = {
      id: 164,
      name: 'Falcon 9',
      full_name: 'Falcon 9 Block 5',
      description: 'Two-stage orbital rocket.',
      image_url: 'https://example.com/f9.jpg',
      launch_cost: 67000000,
      maiden_flight: '2018-05-11',
      manufacturer: { name: 'SpaceX', country_code: 'USA' },
    }

    expect(mapApiLauncherToRocket(dto)).toEqual({
      id: '164',
      name: 'Falcon 9 Block 5',
      description: 'Two-stage orbital rocket.',
      imageUrl: 'https://example.com/f9.jpg',
      launchCost: 67000000,
      country: 'USA',
      firstFlight: '2018-05-11',
      isCustom: false,
    })
  })

  it('normalizes missing or blank fields safely and falls back to name when full_name is empty', () => {
    const dto: ApiLauncherConfig = {
      id: 207,
      name: 'Starship',
      full_name: '   ',
      description: '',
      image_url: null,
      launch_cost: null,
      maiden_flight: null,
      manufacturer: null,
    }

    expect(mapApiLauncherToRocket(dto)).toEqual({
      id: '207',
      name: 'Starship',
      description: null,
      imageUrl: null,
      launchCost: null,
      country: null,
      firstFlight: null,
      isCustom: false,
    })
  })

  it('preserves launch_cost of 0 and normalizes negative or NaN launch_cost to null', () => {
    const baseDto: ApiLauncherConfig = {
      id: 1,
      name: 'Test',
      full_name: 'Test Rocket',
      description: null,
      image_url: null,
      launch_cost: 0,
      maiden_flight: null,
      manufacturer: null,
    }

    expect(mapApiLauncherToRocket(baseDto).launchCost).toBe(0)
    expect(mapApiLauncherToRocket({ ...baseDto, launch_cost: '7000000' }).launchCost).toBe(7000000)
    expect(mapApiLauncherToRocket({ ...baseDto, launch_cost: ' 0 ' }).launchCost).toBe(0)
    expect(mapApiLauncherToRocket({ ...baseDto, launch_cost: '   ' }).launchCost).toBeNull()
    expect(mapApiLauncherToRocket({ ...baseDto, launch_cost: 'invalid' }).launchCost).toBeNull()
    expect(mapApiLauncherToRocket({ ...baseDto, launch_cost: -50 }).launchCost).toBeNull()
    expect(mapApiLauncherToRocket({ ...baseDto, launch_cost: Number.NaN }).launchCost).toBeNull()
  })

  it('requests exact SpaceX v2.2.0 list URL with mode=detailed and limit=20', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ count: 0, next: null, previous: null, results: [] }), { status: 200 }),
    )

    const rockets = await fetchSpaceXRockets()

    expect(rockets).toEqual([])
    expect(fetchMock).toHaveBeenCalledWith(
      'https://lldev.thespacedevs.com/2.2.0/config/launcher/?manufacturer__name=SpaceX&mode=detailed&limit=20',
      expect.objectContaining({ signal: expect.any(AbortSignal) }),
    )
  })

  it('throws RocketApiError with status on non-OK HTTP responses', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(() =>
      Promise.resolve(new Response(JSON.stringify({ detail: 'Not found.' }), { status: 404 })),
    )

    await expect(fetchRocketById('999999')).rejects.toBeInstanceOf(RocketApiError)
    await expect(fetchRocketById('999999')).rejects.toMatchObject({
      name: 'RocketApiError',
      status: 404,
      message: 'Not found.',
    })
  })
})
