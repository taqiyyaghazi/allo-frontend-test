const FALLBACK_TEXT = 'N/A'
const FALLBACK_DESCRIPTION = 'No description available.'

const usdFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
})

const dateFormatter = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
  timeZone: 'UTC',
})

export function formatLaunchCost (cost: number | null | undefined): string {
  if (typeof cost !== 'number' || !Number.isFinite(cost) || cost < 0) {
    return FALLBACK_TEXT
  }
  return usdFormatter.format(cost)
}

export function formatFirstFlight (dateStr: string | null | undefined): string {
  const trimmed = dateStr?.trim()
  if (!trimmed) {
    return FALLBACK_TEXT
  }

  const isoMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed)
  if (isoMatch) {
    const year = Number(isoMatch[1])
    const month = Number(isoMatch[2])
    const day = Number(isoMatch[3])
    const date = new Date(Date.UTC(year, month - 1, day))
    if (
      date.getUTCFullYear() === year &&
      date.getUTCMonth() === month - 1 &&
      date.getUTCDate() === day
    ) {
      return dateFormatter.format(date)
    }
    return FALLBACK_TEXT
  }

  const parsed = new Date(trimmed)
  if (Number.isNaN(parsed.getTime())) {
    return FALLBACK_TEXT
  }

  return dateFormatter.format(parsed)
}

export function formatCountry (country: string | null | undefined): string {
  const trimmed = country?.trim()
  return trimmed ? trimmed : FALLBACK_TEXT
}

export function formatDescription (description: string | null | undefined): string {
  const trimmed = description?.trim()
  return trimmed ? trimmed : FALLBACK_DESCRIPTION
}
