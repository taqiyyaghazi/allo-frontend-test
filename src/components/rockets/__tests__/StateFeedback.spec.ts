import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { createVuetify } from 'vuetify'
import * as components from 'vuetify/components'
import * as directives from 'vuetify/directives'
import StateFeedback from '@/components/rockets/StateFeedback.vue'

function mountWithVuetify (props: InstanceType<typeof StateFeedback>['$props']) {
  const vuetify = createVuetify({ components, directives })
  return mount(StateFeedback, {
    props,
    global: { plugins: [vuetify] },
  })
}

describe('StateFeedback', () => {
  it('renders loading state message', () => {
    const wrapper = mountWithVuetify({ type: 'loading', message: 'Fetching rockets...' })
    expect(wrapper.find('[data-testid="state-loading"]').exists()).toBe(true)
    expect(wrapper.text()).toContain('Fetching rockets...')
  })

  it('renders error message and emits retry when Retry button is clicked', async () => {
    const wrapper = mountWithVuetify({ type: 'error', message: 'API failed' })
    expect(wrapper.find('[data-testid="state-error"]').text()).toContain('API failed')

    await wrapper.find('[data-testid="retry-button"]').trigger('click')
    expect(wrapper.emitted('retry')).toHaveLength(1)
  })

  it('hides Retry button when showRetry is false', () => {
    const wrapper = mountWithVuetify({
      type: 'error',
      message: 'Rocket not found.',
      showRetry: false,
    })

    expect(wrapper.find('[data-testid="state-error"]').text()).toContain('Rocket not found.')
    expect(wrapper.find('[data-testid="retry-button"]').exists()).toBe(false)
  })

  it('renders empty state and emits action when action button is clicked', async () => {
    const wrapper = mountWithVuetify({
      type: 'empty',
      title: 'No matches',
      actionLabel: 'Reset Filters',
    })

    await wrapper.find('[data-testid="empty-action-button"]').trigger('click')
    expect(wrapper.emitted('action')).toHaveLength(1)
  })
})
