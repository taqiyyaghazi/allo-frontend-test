import type {
  ApiLauncherConfig,
  ApiLauncherListResponse,
  Rocket,
} from '@/types/rocket'

export const LL_API_BASE_URL = 'https://lldev.thespacedevs.com/2.2.0'
export const SPACEX_ROCKETS_ENDPOINT = `${LL_API_BASE_URL}/config/launcher/?manufacturer__name=SpaceX&mode=detailed&limit=20`

const REQUEST_TIMEOUT_MS = 15_000

export class RocketApiError extends Error {
  readonly status?: number
  readonly isTimeout: boolean

  constructor (message: string, options?: { status?: number; isTimeout?: boolean }) {
    super(message)
    this.name = 'RocketApiError'
    this.status = options?.status
    this.isTimeout = options?.isTimeout ?? false
  }
}

function normalizeOptionalText (value: string | null | undefined): string | null {
  const trimmed = value?.trim()
  return trimmed ? trimmed : null
}

function normalizeLaunchCost (value: number | string | null | undefined): number | null {
  if (value === null || value === undefined) {
    return null
  }
  if (typeof value === 'string') {
    const trimmed = value.trim()
    if (!trimmed) {
      return null
    }
    const parsed = Number(trimmed)
    return Number.isFinite(parsed) && parsed >= 0 ? parsed : null
  }
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) {
    return null
  }
  return value
}

export function mapApiLauncherToRocket (dto: ApiLauncherConfig): Rocket {
  return {
    id: String(dto.id),
    name: dto.full_name?.trim() || dto.name?.trim() || 'Unnamed Rocket',
    description: normalizeOptionalText(dto.description),
    imageUrl: normalizeOptionalText(dto.image_url),
    launchCost: normalizeLaunchCost(dto.launch_cost),
    country: normalizeOptionalText(dto.manufacturer?.country_code),
    firstFlight: normalizeOptionalText(dto.maiden_flight),
    isCustom: false,
  }
}

async function requestJson<T> (url: string, externalSignal?: AbortSignal): Promise<T> {
  const controller = new AbortController()
  let timedOut = false

  const timeoutId = setTimeout(() => {
    timedOut = true
    controller.abort()
  }, REQUEST_TIMEOUT_MS)

  const onExternalAbort = () => controller.abort()
  if (externalSignal) {
    if (externalSignal.aborted) {
      clearTimeout(timeoutId)
      throw new RocketApiError('Request was cancelled.')
    }
    externalSignal.addEventListener('abort', onExternalAbort, { once: true })
  }

  try {
    const response = await fetch(url, {
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    })

    if (!response.ok) {
      let detailMessage = `Request failed with status ${response.status}.`
      try {
        const body = (await response.json()) as { detail?: unknown }
        if (typeof body.detail === 'string' && body.detail.trim()) {
          detailMessage = body.detail.trim()
        }
      } catch {
        // Ignore JSON parse errors on error responses
      }
      throw new RocketApiError(detailMessage, { status: response.status })
    }

    return (await response.json()) as T
  } catch (error) {
    if (error instanceof RocketApiError) {
      throw error
    }
    if (timedOut) {
      throw new RocketApiError('Request timed out. Please try again.', { isTimeout: true })
    }
    throw new RocketApiError('Failed to connect to Launch Library API. Please check your connection and try again.')
  } finally {
    clearTimeout(timeoutId)
    externalSignal?.removeEventListener('abort', onExternalAbort)
  }
}

export async function fetchSpaceXRockets (signal?: AbortSignal): Promise<Rocket[]> {
  const data = await requestJson<ApiLauncherListResponse>(SPACEX_ROCKETS_ENDPOINT, signal)
  const results = Array.isArray(data.results) ? data.results : []
  return results.map(mapApiLauncherToRocket)
}

export async function fetchRocketById (id: string, signal?: AbortSignal): Promise<Rocket> {
  const url = `${LL_API_BASE_URL}/config/launcher/${encodeURIComponent(id)}/`
  const data = await requestJson<ApiLauncherConfig>(url, signal)
  return mapApiLauncherToRocket(data)
}
