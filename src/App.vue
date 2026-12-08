<template>
  <v-app>
    <v-app-bar
      border="b"
      elevation="0"
    >
      <v-container class="d-flex align-center py-0">
        <router-link
          class="d-inline-flex align-center ga-2 text-decoration-none text-high-emphasis"
          to="/"
        >
          <v-icon
            color="primary"
            icon="mdi-rocket-launch"
          />
          <span class="text-subtitle-1 font-weight-bold">
            SpaceX Rockets
          </span>
        </router-link>
      </v-container>
    </v-app-bar>

    <v-main>
      <router-view />
    </v-main>
  </v-app>
</template>

<script lang="ts" setup>
  //
</script>
