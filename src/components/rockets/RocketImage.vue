<template>
  <v-sheet
    class="rocket-image-wrapper overflow-hidden d-flex align-center justify-center"
    color="surface-variant"
    :height="height"
    :min-height="minHeight"
    rounded="0"
  >
    <v-img
      v-if="showImage"
      :alt="alt"
      :cover="cover"
      :height="height"
      :min-height="minHeight"
      :src="src ?? undefined"
      width="100%"
      @error="hasLoadError = true"
    >
      <template #placeholder>
        <div class="d-flex align-center justify-center fill-height">
          <v-progress-circular
            color="primary"
            indeterminate
            size="28"
          />
        </div>
      </template>
    </v-img>

    <div
      v-else
      class="d-flex flex-column align-center justify-center text-medium-emphasis pa-4 text-center"
      data-testid="rocket-image-placeholder"
    >
      <v-icon
        icon="mdi-rocket-launch-outline"
        size="48"
      />
      <span class="text-caption mt-2">Image unavailable</span>
    </div>
  </v-sheet>
</template>

<script lang="ts" setup>
  import { computed, ref, watch } from 'vue'

  const props = withDefaults(defineProps<{
    src: string | null
    alt: string
    height?: number | string
    minHeight?: number | string
    cover?: boolean
  }>(), {
    height: 220,
    minHeight: undefined,
    cover: true,
  })

  const hasLoadError = ref(false)

  watch(() => props.src, () => {
    hasLoadError.value = false
  })

  const showImage = computed(() => Boolean(props.src?.trim()) && !hasLoadError.value)
</script>
