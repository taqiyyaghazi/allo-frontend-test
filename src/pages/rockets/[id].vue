<template>
  <v-container class="py-8">
    <v-btn
      class="mb-6"
      data-testid="back-button"
      prepend-icon="mdi-arrow-left"
      variant="text"
      @click="router.push('/')"
    >
      Back to Rockets
    </v-btn>

    <StateFeedback
      v-if="store.detailStatus === 'loading'"
      message="Loading rocket details..."
      type="loading"
    />

    <StateFeedback
      v-else-if="store.detailStatus === 'error'"
      :message="store.detailError ?? 'Unable to load rocket details.'"
      :show-retry="isRetryableError"
      title="Failed to load rocket details"
      type="error"
      @retry="handleRetry"
    />

    <v-card
      v-else-if="rocket"
      class="overflow-hidden"
      data-testid="rocket-detail-card"
      rounded="lg"
      variant="elevated"
    >
      <v-row no-gutters>
        <v-col
          cols="12"
          md="5"
        >
          <RocketImage
            :alt="rocket.name"
            height="100%"
            min-height="260"
            :src="rocket.imageUrl"
          />
        </v-col>

        <v-col
          cols="12"
          md="7"
        >
          <v-card-item class="pt-6 px-6">
            <div class="d-flex flex-wrap align-center ga-3">
              <h1 class="text-h4 font-weight-bold">
                {{ rocket.name }}
              </h1>
              <v-chip
                v-if="rocket.isCustom"
                color="primary"
                data-testid="detail-custom-badge"
                label
                size="small"
                variant="tonal"
              >
                Custom
              </v-chip>
            </div>
          </v-card-item>

          <v-card-text class="px-6 pb-6">
            <p class="text-body-1 text-medium-emphasis mb-6">
              {{ formattedDescription }}
            </p>

            <v-divider class="mb-6" />

            <v-row>
              <v-col
                cols="12"
                sm="4"
              >
                <div class="text-caption text-medium-emphasis text-uppercase">
                  Cost per Launch
                </div>
                <div
                  class="text-subtitle-1 font-weight-medium mt-1"
                  data-testid="detail-launch-cost"
                >
                  {{ formattedCost }}
                </div>
              </v-col>

              <v-col
                cols="12"
                sm="4"
              >
                <div class="text-caption text-medium-emphasis text-uppercase">
                  Country
                </div>
                <div
                  class="text-subtitle-1 font-weight-medium mt-1"
                  data-testid="detail-country"
                >
                  {{ formattedCountry }}
                </div>
              </v-col>

              <v-col
                cols="12"
                sm="4"
              >
                <div class="text-caption text-medium-emphasis text-uppercase">
                  First Flight
                </div>
                <div
                  class="text-subtitle-1 font-weight-medium mt-1"
                  data-testid="detail-first-flight"
                >
                  {{ formattedFirstFlight }}
                </div>
              </v-col>
            </v-row>
          </v-card-text>
        </v-col>
      </v-row>
    </v-card>
  </v-container>
</template>

<script lang="ts" setup>
  import { computed, onUnmounted, watch } from 'vue'
  import { useRoute, useRouter } from 'vue-router'
  import RocketImage from '@/components/rockets/RocketImage.vue'
  import StateFeedback from '@/components/rockets/StateFeedback.vue'
  import { useRocketsStore } from '@/stores/rockets'
  import {
    formatCountry,
    formatDescription,
    formatFirstFlight,
    formatLaunchCost,
  } from '@/utils/formatters'

  const route = useRoute()
  const router = useRouter()
  const store = useRocketsStore()

  const rocketId = computed(() => {
    const params = route.params as Record<string, string | string[] | undefined>
    const rawId = params.id
    return Array.isArray(rawId) ? (rawId[0] ?? '') : (rawId ?? '')
  })

  const rocket = computed(() => store.detailRocket)
  const isRetryableError = computed(() => !rocketId.value.startsWith('custom-'))

  const formattedDescription = computed(() => formatDescription(rocket.value?.description))
  const formattedCost = computed(() => formatLaunchCost(rocket.value?.launchCost))
  const formattedCountry = computed(() => formatCountry(rocket.value?.country))
  const formattedFirstFlight = computed(() => formatFirstFlight(rocket.value?.firstFlight))

  watch(
    rocketId,
    id => {
      if (id) {
        void store.fetchRocketById(id)
      }
    },
    { immediate: true },
  )

  onUnmounted(() => {
    store.clearDetail()
  })

  function handleRetry () {
    if (rocketId.value) {
      void store.fetchRocketById(rocketId.value)
    }
  }
</script>
