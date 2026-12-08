import { nextTick } from 'vue'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { createMemoryHistory, createRouter } from 'vue-router'
import { createVuetify } from 'vuetify'
import * as components from 'vuetify/components'
import * as directives from 'vuetify/directives'
import RocketListPage from '@/pages/index.vue'
import * as rocketApi from '@/services/rocketApi'
import { useRocketsStore } from '@/stores/rockets'
import type { Rocket } from '@/types/rocket'

const mockRockets: Rocket[] = [
  {
    id: '164',
    name: 'Falcon 9 Block 5',
    description: 'Reusable orbital rocket.',
    imageUrl: 'https://example.com/f9.jpg',
    launchCost: 67000000,
    country: 'USA',
    firstFlight: '2018-05-11',
    isCustom: false,
  },
  {
    id: '161',
    name: 'Falcon Heavy',
    description: 'Super heavy-lift rocket.',
    imageUrl: null,
    launchCost: 97000000,
    country: 'USA',
    firstFlight: '2018-02-06',
    isCustom: false,
  },
]

function mountListPage (pinia = createPinia()) {
  const vuetify = createVuetify({ components, directives })
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', component: RocketListPage },
      { path: '/rockets/:id', component: { template: '<div>Detail</div>' } },
    ],
  })

  return mount(RocketListPage, {
    attachTo: document.body,
    global: {
      plugins: [pinia, vuetify, router],
      stubs: {
        teleport: true,
      },
    },
  })
}

describe('RocketListPage (src/pages/index.vue)', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.restoreAllMocks()
  })

  it('shows loading skeletons while fetching and renders rocket cards on success', async () => {
    let resolveFetch: (rockets: Rocket[]) => void = () => {}
    vi.spyOn(rocketApi, 'fetchSpaceXRockets').mockImplementation(
      () => new Promise<Rocket[]>(resolve => {
        resolveFetch = resolve
      }),
    )

    const wrapper = mountListPage()
    await nextTick()
    expect(wrapper.find('[data-testid="list-skeleton"]').exists()).toBe(true)

    resolveFetch(mockRockets)
    await flushPromises()

    expect(wrapper.find('[data-testid="list-skeleton"]').exists()).toBe(false)
    expect(wrapper.findAll('[data-testid="rocket-card"]')).toHaveLength(2)
    expect(wrapper.text()).toContain('Falcon 9 Block 5')
    wrapper.unmount()
  })

  it('shows error state with Retry button and recovers when Retry is clicked', async () => {
    vi.spyOn(rocketApi, 'fetchSpaceXRockets')
      .mockRejectedValueOnce(new Error('Service unavailable'))
      .mockResolvedValueOnce(mockRockets)

    const wrapper = mountListPage()
    await flushPromises()

    expect(wrapper.find('[data-testid="state-error"]').exists()).toBe(true)
    expect(wrapper.text()).toContain('Service unavailable')

    await wrapper.find('[data-testid="retry-button"]').trigger('click')
    await flushPromises()

    expect(wrapper.find('[data-testid="state-error"]').exists()).toBe(false)
    expect(wrapper.findAll('[data-testid="rocket-card"]')).toHaveLength(2)
    wrapper.unmount()
  })

  it('keeps existing custom rockets visible alongside the error banner when API fetch fails', async () => {
    vi.spyOn(rocketApi, 'fetchSpaceXRockets').mockRejectedValue(new Error('Offline'))

    const pinia = createPinia()
    setActivePinia(pinia)
    const store = useRocketsStore()
    store.addRocket({
      name: 'Saved Local Rocket',
      description: 'Still accessible offline.',
    })

    const wrapper = mountListPage(pinia)
    await flushPromises()

    expect(wrapper.find('[data-testid="state-error"]').exists()).toBe(true)
    expect(wrapper.findAll('[data-testid="rocket-card"]')).toHaveLength(1)
    expect(wrapper.text()).toContain('Saved Local Rocket')
    wrapper.unmount()
  })

  it('filters rockets interactively by search query and source chip', async () => {
    vi.spyOn(rocketApi, 'fetchSpaceXRockets').mockResolvedValue(mockRockets)

    const pinia = createPinia()
    setActivePinia(pinia)
    const store = useRocketsStore()
    store.addRocket({
      name: 'Allo Custom Booster',
      description: 'Reusable experimental stage.',
    })

    const wrapper = mountListPage(pinia)
    await flushPromises()
    expect(wrapper.findAll('[data-testid="rocket-card"]')).toHaveLength(3)

    await wrapper.find('[data-testid="rocket-search-input"] input').setValue('reusable')
    await nextTick()
    expect(wrapper.findAll('[data-testid="rocket-card"]')).toHaveLength(2)

    await wrapper.find('[data-testid="filter-chip-custom"]').trigger('click')
    await nextTick()
    const cards = wrapper.findAll('[data-testid="rocket-card"]')
    expect(cards).toHaveLength(1)
    expect(cards[0]?.text()).toContain('Allo Custom Booster')

    wrapper.unmount()
  })

  it('adds a new custom rocket via AddRocketDialog and prepends it to the list', async () => {
    vi.spyOn(rocketApi, 'fetchSpaceXRockets').mockResolvedValue(mockRockets)

    const wrapper = mountListPage()
    await flushPromises()
    expect(wrapper.findAll('[data-testid="rocket-card"]')).toHaveLength(2)

    await wrapper.find('[data-testid="open-add-rocket-button"]').trigger('click')
    await flushPromises()

    await wrapper.find('[data-testid="input-name"] input').setValue('Garuda Heavy')
    await wrapper.find('[data-testid="input-description"] textarea').setValue('Custom test vehicle.')
    await wrapper.find('[data-testid="add-rocket-form"]').trigger('submit')
    await flushPromises()

    const cards = wrapper.findAll('[data-testid="rocket-card"]')
    expect(cards).toHaveLength(3)
    expect(cards[0]?.text()).toContain('Garuda Heavy')

    wrapper.unmount()
  })
})
