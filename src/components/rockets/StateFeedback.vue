<template>
  <div
    v-if="type === 'loading'"
    class="d-flex flex-column align-center justify-center py-12 text-center"
    data-testid="state-loading"
  >
    <v-progress-circular
      color="primary"
      indeterminate
      size="44"
    />
    <p class="text-body-1 text-medium-emphasis mt-4">
      {{ message || 'Loading rockets...' }}
    </p>
  </div>

  <v-alert
    v-else-if="type === 'error'"
    border="start"
    class="my-4"
    data-testid="state-error"
    type="error"
    variant="tonal"
  >
    <div class="d-flex flex-column flex-sm-row align-start align-sm-center justify-space-between ga-4">
      <div>
        <div class="text-subtitle-1 font-weight-medium">
          {{ title || 'Something went wrong' }}
        </div>
        <div class="text-body-2 mt-1">
          {{ message || 'Unable to load data. Please try again.' }}
        </div>
      </div>

      <v-btn
        v-if="showRetry"
        color="error"
        data-testid="retry-button"
        prepend-icon="mdi-refresh"
        variant="elevated"
        @click="emit('retry')"
      >
        {{ retryLabel || 'Retry' }}
      </v-btn>
    </div>
  </v-alert>

  <v-sheet
    v-else
    border
    class="d-flex flex-column align-center justify-center pa-8 text-center my-4"
    data-testid="state-empty"
    rounded="lg"
  >
    <v-icon
      color="medium-emphasis"
      icon="mdi-rocket-outline"
      size="48"
    />
    <h3 class="text-h6 mt-3">
      {{ title || 'No rockets found' }}
    </h3>
    <p class="text-body-2 text-medium-emphasis mt-1 mb-4">
      {{ message || 'Try adjusting your search or filter criteria.' }}
    </p>
    <v-btn
      v-if="actionLabel"
      color="primary"
      data-testid="empty-action-button"
      variant="tonal"
      @click="emit('action')"
    >
      {{ actionLabel }}
    </v-btn>
  </v-sheet>
</template>

<script lang="ts" setup>
  withDefaults(defineProps<{
    type: 'loading' | 'error' | 'empty'
    title?: string
    message?: string
    retryLabel?: string
    showRetry?: boolean
    actionLabel?: string
  }>(), {
    title: undefined,
    message: undefined,
    retryLabel: undefined,
    showRetry: true,
    actionLabel: undefined,
  })

  const emit = defineEmits<{
    retry: []
    action: []
  }>()
</script>
