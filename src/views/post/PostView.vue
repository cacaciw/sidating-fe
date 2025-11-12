<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { usePostStore } from '@/stores/post/post.store'
import VButton from '@/components/common/VButton.vue'
import VPostCard from '@/components/post/VPostCard.vue'
import VPostFilterDropdown from '@/components/post/VPostFilterDropdown.vue'
import type { Post } from '@/interfaces/post.interface'
import { isAdmin } from '@/lib/rbac'

const router = useRouter()
const postStore = usePostStore()
const posts = ref<Post[]>([])
const sortOrder = ref('desc')

const fetchPosts = async () => {
  // For User role: No filter based on user profile (show all posts)
  // For Admin role: Show all posts (default behavior)
  await postStore.fetchPosts()
  posts.value = postStore.posts.sort((a, b) => {
    return sortOrder.value === 'asc' 
      ? a.createdAt.getTime() - b.createdAt.getTime() 
      : b.createdAt.getTime() - a.createdAt.getTime()
  })
}

const handleSort = (value: string) => {
  sortOrder.value = value
  fetchPosts()
}

onMounted(fetchPosts)
</script>

<template>
  <main class="w-full min-h-screen bg-pink-500/20 pt-24 py-10 px-4">
    <div class="container mx-auto max-w-7xl">
      <div class="flex justify-between items-center mb-6">
        <h1 class="text-2xl font-bold text-pink-600">Posts</h1>
        
        <div class="flex items-center gap-4">
          <VPostFilterDropdown @sort="handleSort" />
          <VButton
            @click="router.push('/posts/add')"
            class="bg-pink-600 hover:bg-pink-700 text-white"
          >
            Buat Post Baru
          </VButton>
        </div>
      </div>

      <div v-if="posts.length > 0" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <VPostCard
          v-for="post in posts"
          :key="post.id"
          :post="post"
          @deleted="fetchPosts"
        />
      </div>

      <div
        v-else
        class="flex flex-col items-center justify-center bg-white rounded-lg p-8 text-center"
      >
        <h3 class="text-xl font-semibold mb-2">Belum Ada Post</h3>
        <p class="text-gray-600 mb-4">Jadilah yang pertama membuat post!</p>
        <VButton
          @click="router.push('/posts/add')"
          class="bg-pink-600 hover:bg-pink-700 text-white"
        >
          Buat Post Baru
        </VButton>
      </div>
    </div>
  </main>
</template>