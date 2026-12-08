import { describe, expect, it } from 'vitest'
import {
  formatCountry,
  formatDescription,
  formatFirstFlight,
  formatLaunchCost,
} from '@/utils/formatters'

describe('formatters', () => {
  it('formats valid launch cost as USD without decimals', () => {
    expect(formatLaunchCost(67000000)).toBe('$67,000,000')
    expect(formatLaunchCost(0)).toBe('$0')
  })

  it('returns N/A for null, undefined, negative, or NaN launch cost', () => {
    expect(formatLaunchCost(null)).toBe('N/A')
    expect(formatLaunchCost(undefined)).toBe('N/A')
    expect(formatLaunchCost(Number.NaN)).toBe('N/A')
    expect(formatLaunchCost(-100)).toBe('N/A')
  })

  it('formats valid ISO date and returns N/A for missing or invalid dates', () => {
    expect(formatFirstFlight('2006-03-24')).toBe('Mar 24, 2006')
    expect(formatFirstFlight(null)).toBe('N/A')
    expect(formatFirstFlight('')).toBe('N/A')
    expect(formatFirstFlight('TBD')).toBe('N/A')
  })

  it('formats country and description with consistent fallbacks', () => {
    expect(formatCountry('USA')).toBe('USA')
    expect(formatCountry('   ')).toBe('N/A')
    expect(formatCountry(null)).toBe('N/A')
    expect(formatDescription('Heavy lift rocket')).toBe('Heavy lift rocket')
    expect(formatDescription('')).toBe('No description available.')
    expect(formatDescription(null)).toBe('No description available.')
  })
})
