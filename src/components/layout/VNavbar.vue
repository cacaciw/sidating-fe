<script setup lang="ts">
import { useRoute } from 'vue-router'
import { computed } from 'vue'
import VLogoutButton from '../auth/VLogoutButton.vue'
import VButton from '../common/VButton.vue'
import { isAuthenticated, isAdmin } from '@/lib/rbac'
import { useAuthStore } from '@/stores/auth/auth.store'

const route = useRoute()
const authStore = useAuthStore()

// Use authStore user which is reactive to login/logout changes
const userId = computed(() => {
  return authStore.user?.id ?? null
})

const getLinkClass = (path: string) => 
  route.path === path ? 'text-pink-600' : 'text-black hover:text-pink-600'
</script>

<template>
<header class="fixed top-0 left-0 flex items-center w-full gap-x-3 py-4 bg-white z-50">
  <RouterLink to="/" class="text-xl font-bold text-pink-600">SIDating</RouterLink>

  <div v-if="isAuthenticated()">
    <nav class="flex gap-4">
      <RouterLink to="/profiles" :class="getLinkClass('/profiles')" v-if="isAdmin()">Profile</RouterLink>
      <RouterLink to="/posts" :class="getLinkClass('/posts')">Post</RouterLink>
      <RouterLink 
        v-if="userId" 
        :to="`/profiles/${userId}`" 
        :class="getLinkClass(`/profiles/${userId}`)"
      >
        My Profile
      </RouterLink>
    </nav>
  </div>
  
  <div class="ml-auto">
    <div v-if="isAuthenticated()">
      <VLogoutButton />
    </div>
    <RouterLink v-else to="/login" :class="getLinkClass('/login')">
      <VButton class="bg-pink-600 hover:bg-pink-800 text-white px-4 py-2 rounded-xs">
        Login
      </VButton>
    </RouterLink>
  </div>
</header>
</template>