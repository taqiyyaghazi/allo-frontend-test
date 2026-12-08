import { describe, expect, it } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { createVuetify } from 'vuetify'
import * as components from 'vuetify/components'
import * as directives from 'vuetify/directives'
import AddRocketDialog from '@/components/rockets/AddRocketDialog.vue'

function mountDialog (modelValue = true) {
  const vuetify = createVuetify({ components, directives })
  return mount(AddRocketDialog, {
    props: { modelValue },
    attachTo: document.body,
    global: {
      plugins: [vuetify],
      stubs: {
        teleport: true,
      },
    },
  })
}

describe('AddRocketDialog', () => {
  it('blocks submission when required fields are empty', async () => {
    const wrapper = mountDialog(true)

    await wrapper.find('[data-testid="add-rocket-form"]').trigger('submit')
    await flushPromises()

    expect(wrapper.emitted('submit')).toBeUndefined()
    expect(wrapper.text()).toContain('Rocket name is required.')
    expect(wrapper.text()).toContain('Description is required.')
    wrapper.unmount()
  })

  it('blocks submission when imageUrl is invalid or launchCost is negative', async () => {
    const wrapper = mountDialog(true)

    await wrapper.find('[data-testid="input-name"] input').setValue('Allo 1')
    await wrapper.find('[data-testid="input-description"] textarea').setValue('Test description')
    await wrapper.find('[data-testid="input-image-url"] input').setValue('ftp://invalid-url')
    await wrapper.find('[data-testid="input-launch-cost"] input').setValue('-500')

    await wrapper.find('[data-testid="add-rocket-form"]').trigger('submit')
    await flushPromises()

    expect(wrapper.emitted('submit')).toBeUndefined()
    wrapper.unmount()
  })

  it('emits normalized NewRocketInput when required fields are valid and optional fields are empty', async () => {
    const wrapper = mountDialog(true)

    await wrapper.find('[data-testid="input-name"] input').setValue('  Allo Launcher  ')
    await wrapper.find('[data-testid="input-description"] textarea').setValue('  Custom rocket  ')

    await wrapper.find('[data-testid="add-rocket-form"]').trigger('submit')
    await flushPromises()

    expect(wrapper.emitted('submit')?.[0]).toEqual([
      {
        name: 'Allo Launcher',
        description: 'Custom rocket',
        imageUrl: undefined,
        launchCost: null,
        country: undefined,
        firstFlight: undefined,
      },
    ])
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([false])
    wrapper.unmount()
  })
})
