<template>
  <v-row
    align="center"
    class="mb-4"
    dense
  >
    <v-col
      cols="12"
      md="6"
    >
      <v-text-field
        clearable
        data-testid="rocket-search-input"
        density="comfortable"
        hide-details
        label="Search rockets by name or description"
        :model-value="searchQuery"
        prepend-inner-icon="mdi-magnify"
        variant="outlined"
        @update:model-value="emit('update:searchQuery', $event ?? '')"
      />
    </v-col>

    <v-col
      class="d-flex flex-wrap align-center justify-space-between justify-md-end ga-3"
      cols="12"
      md="6"
    >
      <v-chip-group
        color="primary"
        mandatory
        :model-value="sourceFilter"
        @update:model-value="handleFilterChange"
      >
        <v-chip
          data-testid="filter-chip-all"
          filter
          value="all"
          variant="tonal"
        >
          All
        </v-chip>
        <v-chip
          data-testid="filter-chip-api"
          filter
          value="api"
          variant="tonal"
        >
          SpaceX
        </v-chip>
        <v-chip
          data-testid="filter-chip-custom"
          filter
          value="custom"
          variant="tonal"
        >
          Custom
        </v-chip>
      </v-chip-group>

      <v-btn
        color="primary"
        data-testid="open-add-rocket-button"
        prepend-icon="mdi-plus"
        @click="emit('open-add')"
      >
        Add Rocket
      </v-btn>
    </v-col>

    <v-col
      v-if="totalCount > 0"
      cols="12"
    >
      <span class="text-caption text-medium-emphasis">
        Showing {{ filteredCount }} of {{ totalCount }} rockets
      </span>
    </v-col>
  </v-row>
</template>

<script lang="ts" setup>
  import type { RocketSourceFilter } from '@/types/rocket'

  defineProps<{
    searchQuery: string
    sourceFilter: RocketSourceFilter
    totalCount: number
    filteredCount: number
  }>()

  const emit = defineEmits<{
    'update:searchQuery': [value: string]
    'update:sourceFilter': [value: RocketSourceFilter]
    'open-add': []
  }>()

  function handleFilterChange (value: unknown) {
    if (value === 'all' || value === 'api' || value === 'custom') {
      emit('update:sourceFilter', value)
    }
  }
</script>
