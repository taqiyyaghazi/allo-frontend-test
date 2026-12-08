<template>
  <v-card
    class="rocket-card d-flex flex-column fill-height"
    data-testid="rocket-card"
    hover
    rounded="lg"
    variant="elevated"
    @click="emit('select', rocket.id)"
  >
    <RocketImage
      :alt="rocket.name"
      :height="220"
      :src="rocket.imageUrl"
    />

    <v-card-item>
      <div class="d-flex align-center justify-space-between ga-2">
        <v-card-title class="text-h6 pa-0 text-truncate">
          {{ rocket.name }}
        </v-card-title>
        <v-chip
          v-if="rocket.isCustom"
          color="primary"
          data-testid="custom-badge"
          label
          size="x-small"
          variant="tonal"
        >
          Custom
        </v-chip>
      </div>
    </v-card-item>

    <v-card-text class="flex-grow-1 pt-1">
      <p class="rocket-card__description text-body-2 text-medium-emphasis mb-0">
        {{ formattedDescription }}
      </p>
    </v-card-text>

    <v-card-actions class="px-4 pb-4 pt-0">
      <span class="text-caption text-primary font-weight-medium d-inline-flex align-center ga-1">
        View details
        <v-icon
          icon="mdi-arrow-right"
          size="16"
        />
      </span>
    </v-card-actions>
  </v-card>
</template>

<script lang="ts" setup>
  import { computed } from 'vue'
  import RocketImage from './RocketImage.vue'
  import type { Rocket } from '@/types/rocket'
  import { formatDescription } from '@/utils/formatters'

  const props = defineProps<{
    rocket: Rocket
  }>()

  const emit = defineEmits<{
    select: [id: string]
  }>()

  const formattedDescription = computed(() => formatDescription(props.rocket.description))
</script>

<style scoped>
.rocket-card {
  cursor: pointer;
}

.rocket-card__description {
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>
