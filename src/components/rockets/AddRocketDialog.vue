<template>
  <v-dialog
    max-width="560"
    :model-value="modelValue"
    @update:model-value="emit('update:modelValue', $event)"
  >
    <v-card rounded="lg">
      <v-card-title class="text-h6 pt-5 px-6">
        Add New Rocket
      </v-card-title>
      <v-card-subtitle class="px-6">
        Saved locally in this app session and browser storage.
      </v-card-subtitle>

      <v-form
        ref="formRef"
        data-testid="add-rocket-form"
        @submit.prevent="handleSubmit"
      >
        <v-card-text class="px-6 pt-4">
          <v-text-field
            v-model="form.name"
            class="mb-2"
            data-testid="input-name"
            label="Rocket Name *"
            placeholder="e.g. Starship Block 3"
            :rules="nameRules"
            variant="outlined"
          />

          <v-textarea
            v-model="form.description"
            auto-grow
            class="mb-2"
            data-testid="input-description"
            label="Description *"
            placeholder="Brief overview of the launch vehicle"
            rows="3"
            :rules="descriptionRules"
            variant="outlined"
          />

          <v-text-field
            v-model="form.imageUrl"
            class="mb-2"
            data-testid="input-image-url"
            hint="Optional. Must start with http:// or https://"
            label="Image URL"
            placeholder="https://example.com/rocket.jpg"
            :rules="imageUrlRules"
            variant="outlined"
          />

          <v-row dense>
            <v-col
              cols="12"
              sm="6"
            >
              <v-text-field
                v-model="form.launchCost"
                class="mb-2"
                data-testid="input-launch-cost"
                label="Cost per Launch (USD)"
                min="0"
                placeholder="e.g. 67000000"
                :rules="launchCostRules"
                type="number"
                variant="outlined"
              />
            </v-col>

            <v-col
              cols="12"
              sm="6"
            >
              <v-text-field
                v-model="form.country"
                class="mb-2"
                data-testid="input-country"
                label="Country"
                placeholder="e.g. USA"
                variant="outlined"
              />
            </v-col>
          </v-row>

          <v-text-field
            v-model="form.firstFlight"
            data-testid="input-first-flight"
            label="First Flight Date"
            type="date"
            variant="outlined"
          />
        </v-card-text>

        <v-card-actions class="px-6 pb-5 pt-0">
          <v-spacer />
          <v-btn
            variant="text"
            @click="closeDialog"
          >
            Cancel
          </v-btn>
          <v-btn
            color="primary"
            data-testid="submit-rocket-button"
            type="submit"
            variant="elevated"
          >
            Save Rocket
          </v-btn>
        </v-card-actions>
      </v-form>
    </v-card>
  </v-dialog>
</template>

<script lang="ts" setup>
  import { reactive, ref, watch } from 'vue'
  import type { NewRocketInput } from '@/types/rocket'

  const props = defineProps<{
    modelValue: boolean
  }>()

  const emit = defineEmits<{
    'update:modelValue': [value: boolean]
    submit: [payload: NewRocketInput]
  }>()

  interface ValidatableForm {
    validate: () => Promise<{ valid: boolean }>
    resetValidation: () => void
  }

  const formRef = ref<ValidatableForm | null>(null)

  const form = reactive({
    name: '',
    description: '',
    imageUrl: '',
    launchCost: '',
    country: '',
    firstFlight: '',
  })

  const nameRules = [
    (value: string) => Boolean(value?.trim()) || 'Rocket name is required.',
  ]

  const descriptionRules = [
    (value: string) => Boolean(value?.trim()) || 'Description is required.',
  ]

  const imageUrlRules = [
    (value: string) => {
      const trimmed = value?.trim()
      if (!trimmed) {
        return true
      }
      return /^https?:\/\/.+/i.test(trimmed) || 'Image URL must start with http:// or https://'
    },
  ]

  const launchCostRules = [
    (value: string) => {
      const trimmed = String(value ?? '').trim()
      if (!trimmed) {
        return true
      }
      const parsed = Number(trimmed)
      return (Number.isFinite(parsed) && parsed >= 0) || 'Cost must be a non-negative number.'
    },
  ]

  function resetForm () {
    form.name = ''
    form.description = ''
    form.imageUrl = ''
    form.launchCost = ''
    form.country = ''
    form.firstFlight = ''
    formRef.value?.resetValidation()
  }

  watch(() => props.modelValue, isOpen => {
    if (!isOpen) {
      resetForm()
    }
  })

  function closeDialog () {
    emit('update:modelValue', false)
  }

  async function handleSubmit () {
    const result = await formRef.value?.validate()
    if (!result?.valid) {
      return
    }

    const trimmedCost = String(form.launchCost ?? '').trim()
    const parsedCost = trimmedCost ? Number(trimmedCost) : null

    const payload: NewRocketInput = {
      name: form.name.trim(),
      description: form.description.trim(),
      imageUrl: form.imageUrl.trim() || undefined,
      launchCost: parsedCost !== null && Number.isFinite(parsedCost) ? parsedCost : null,
      country: form.country.trim() || undefined,
      firstFlight: form.firstFlight.trim() || undefined,
    }

    emit('submit', payload)
    closeDialog()
  }
</script>
