<template>
  <v-container class="py-8">
    <div class="mb-6">
      <h1 class="text-h4 font-weight-bold">
        SpaceX Rockets
      </h1>
      <p class="text-body-2 text-medium-emphasis mt-1">
        Browse SpaceX launch vehicles or add your own custom rocket entry.
      </p>
    </div>

    <RocketFilterBar
      :filtered-count="store.filteredRockets.length"
      :search-query="store.searchQuery"
      :source-filter="store.sourceFilter"
      :total-count="store.allRockets.length"
      @open-add="isAddDialogOpen = true"
      @update:search-query="store.searchQuery = $event"
      @update:source-filter="store.sourceFilter = $event"
    />

    <StateFeedback
      v-if="store.listStatus === 'error'"
      :message="store.listError ?? 'Failed to load SpaceX rockets.'"
      title="Failed to load rockets"
      type="error"
      @retry="store.fetchRockets(true)"
    />

    <v-row
      v-if="isInitialLoading"
      data-testid="list-skeleton"
    >
      <v-col
        v-for="n in 6"
        :key="n"
        cols="12"
        md="4"
        sm="6"
      >
        <v-skeleton-loader type="image, article" />
      </v-col>
    </v-row>

    <v-row v-else-if="store.filteredRockets.length > 0">
      <v-col
        v-for="rocket in store.filteredRockets"
        :key="rocket.id"
        cols="12"
        md="4"
        sm="6"
      >
        <RocketCard
          :rocket="rocket"
          @select="handleSelectRocket"
        />
      </v-col>
    </v-row>

    <StateFeedback
      v-else-if="showEmptyState"
      :action-label="hasActiveFilter ? 'Reset Filters' : undefined"
      :message="emptyMessage"
      title="No rockets found"
      type="empty"
      @action="store.resetFilters()"
    />

    <AddRocketDialog
      v-model="isAddDialogOpen"
      @submit="handleAddRocket"
    />

    <v-snackbar
      v-model="snackbar.show"
      color="success"
      timeout="3000"
    >
      {{ snackbar.text }}
    </v-snackbar>
  </v-container>
</template>

<script lang="ts" setup>
  import { computed, onMounted, reactive, ref } from 'vue'
  import { useRouter } from 'vue-router'
  import AddRocketDialog from '@/components/rockets/AddRocketDialog.vue'
  import RocketCard from '@/components/rockets/RocketCard.vue'
  import RocketFilterBar from '@/components/rockets/RocketFilterBar.vue'
  import StateFeedback from '@/components/rockets/StateFeedback.vue'
  import { useRocketsStore } from '@/stores/rockets'
  import type { NewRocketInput } from '@/types/rocket'

  const router = useRouter()
  const store = useRocketsStore()

  const isAddDialogOpen = ref(false)
  const snackbar = reactive({
    show: false,
    text: '',
  })

  const isInitialLoading = computed(
    () => (store.listStatus === 'idle' || store.listStatus === 'loading') && store.allRockets.length === 0,
  )

  const hasActiveFilter = computed(
    () => Boolean(store.searchQuery.trim()) || store.sourceFilter !== 'all',
  )

  const showEmptyState = computed(
    () =>
      store.listStatus === 'success' ||
      (store.listStatus === 'error' && hasActiveFilter.value && store.allRockets.length > 0),
  )

  const emptyMessage = computed(() => {
    if (hasActiveFilter.value) {
      return 'No rockets match your current search or filter.'
    }
    return 'No rockets are available right now.'
  })

  onMounted(() => {
    void store.fetchRockets()
  })

  function handleSelectRocket (id: string) {
    void router.push(`/rockets/${encodeURIComponent(id)}`)
  }

  function handleAddRocket (payload: NewRocketInput) {
    const created = store.addRocket(payload)
    snackbar.text = `Added "${created.name}" to the rocket list.`
    snackbar.show = true
  }
</script>
