import { beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { createMemoryHistory, createRouter } from 'vue-router'
import { createVuetify } from 'vuetify'
import * as components from 'vuetify/components'
import * as directives from 'vuetify/directives'
import RocketDetailPage from '@/pages/rockets/[id].vue'
import * as rocketApi from '@/services/rocketApi'
import { useRocketsStore } from '@/stores/rockets'
import type { Rocket } from '@/types/rocket'

async function mountDetailPage (rocketId: string, pinia = createPinia()) {
  const vuetify = createVuetify({ components, directives })
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', component: { template: '<div>List</div>' } },
      { path: '/rockets/:id', component: RocketDetailPage },
    ],
  })

  await router.push(`/rockets/${rocketId}`)
  await router.isReady()

  return mount(RocketDetailPage, {
    global: {
      plugins: [pinia, vuetify, router],
    },
  })
}

describe('RocketDetailPage (src/pages/rockets/[id].vue)', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.restoreAllMocks()
  })

  it('renders custom rocket from store without hitting API and formats missing fields as N/A', async () => {
    const detailSpy = vi.spyOn(rocketApi, 'fetchRocketById')

    const pinia = createPinia()
    setActivePinia(pinia)
    const store = useRocketsStore()
    const created = store.addRocket({
      name: 'Minimal Custom Rocket',
      description: 'Only required fields provided.',
    })

    const wrapper = await mountDetailPage(created.id, pinia)
    await flushPromises()

    expect(detailSpy).not.toHaveBeenCalled()
    expect(wrapper.find('[data-testid="rocket-detail-card"]').exists()).toBe(true)
    expect(wrapper.text()).toContain('Minimal Custom Rocket')
    expect(wrapper.find('[data-testid="detail-launch-cost"]').text()).toBe('N/A')
    expect(wrapper.find('[data-testid="detail-country"]').text()).toBe('N/A')
    expect(wrapper.find('[data-testid="detail-first-flight"]').text()).toBe('N/A')
    expect(wrapper.find('[data-testid="rocket-image-placeholder"]').exists()).toBe(true)
  })

  it('fetches from API on direct URL load and displays all 6 formatted fields', async () => {
    const apiRocket: Rocket = {
      id: '164',
      name: 'Falcon 9 Block 5',
      description: 'Two-stage orbital rocket.',
      imageUrl: 'https://example.com/f9.jpg',
      launchCost: 67000000,
      country: 'USA',
      firstFlight: '2018-05-11',
      isCustom: false,
    }
    vi.spyOn(rocketApi, 'fetchRocketById').mockResolvedValue(apiRocket)

    const wrapper = await mountDetailPage('164')
    await flushPromises()

    expect(wrapper.text()).toContain('Falcon 9 Block 5')
    expect(wrapper.text()).toContain('Two-stage orbital rocket.')
    expect(wrapper.find('[data-testid="detail-launch-cost"]').text()).toBe('$67,000,000')
    expect(wrapper.find('[data-testid="detail-country"]').text()).toBe('USA')
    expect(wrapper.find('[data-testid="detail-first-flight"]').text()).toBe('May 11, 2018')
  })

  it('shows clean not-found error without Retry button or API call for missing custom rocket ID', async () => {
    const detailSpy = vi.spyOn(rocketApi, 'fetchRocketById')

    const wrapper = await mountDetailPage('custom-99999')
    await flushPromises()

    expect(detailSpy).not.toHaveBeenCalled()
    expect(wrapper.find('[data-testid="state-error"]').text()).toContain('Rocket not found.')
    expect(wrapper.find('[data-testid="retry-button"]').exists()).toBe(false)
  })

  it('shows error state with Retry button on API failure and recovers on retry', async () => {
    const apiRocket: Rocket = {
      id: '161',
      name: 'Falcon Heavy',
      description: 'Heavy lift.',
      imageUrl: null,
      launchCost: null,
      country: 'USA',
      firstFlight: null,
      isCustom: false,
    }
    vi.spyOn(rocketApi, 'fetchRocketById')
      .mockRejectedValueOnce(new Error('Timeout'))
      .mockResolvedValueOnce(apiRocket)

    const wrapper = await mountDetailPage('161')
    await flushPromises()

    expect(wrapper.find('[data-testid="state-error"]').text()).toContain('Timeout')

    await wrapper.find('[data-testid="retry-button"]').trigger('click')
    await flushPromises()

    expect(wrapper.find('[data-testid="rocket-detail-card"]').exists()).toBe(true)
    expect(wrapper.text()).toContain('Falcon Heavy')
  })
})
