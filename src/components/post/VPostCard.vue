<script setup lang="ts">
import { defineProps } from 'vue'
import { useRouter } from 'vue-router'
import VButton from '@/components/common/VButton.vue'
import type { Post } from '@/interfaces/post.interface'
import VLikeButton from '@/components/post/VLikeButton.vue'
import VDeletePostButton from '@/components/post/VDeletePostButton.vue'

const props = defineProps<{
  post: Post
}>()

const emit = defineEmits<{
  (e: 'deleted'): void
}>()

const router = useRouter()

const handleDeleted = () => {
  emit('deleted')
}

const formatDate = (date: Date) => {
  return new Date(date).toLocaleDateString()
}
</script>

<template>
  <div class="bg-white rounded-lg shadow-md overflow-hidden">
    <img 
      :src="post.imageUrl" 
      :alt="post.caption"
      class="w-full h-64 object-cover"
      @click="router.push(`/posts/${post.id}`)"
      style="cursor: pointer"
    />
    
    <div class="p-4">
      <div class="flex justify-between items-center mb-2">
        <h3 class="font-bold text-lg">{{ post.userId }}</h3>
        <span class="text-sm text-gray-500">{{ formatDate(post.createdAt) }}</span>
      </div>
      
      <p class="text-gray-700 mb-4 line-clamp-2">{{ post.caption }}</p>
      
      <div class="flex justify-between items-center">
        <VLikeButton :id="post.id" user-id="currentUser" :initial-count="post.likes?.length || 0" :liked="post.likes?.includes('currentUser')" />
        <div class="flex gap-2">
          <VButton 
            @click="router.push(`/posts/${post.id}`)"
            class="bg-pink-600 hover:bg-pink-700 text-white"
          >
            View
          </VButton>
          <VButton 
            @click="router.push(`/posts/edit/${post.id}`)"
            class="bg-yellow-600 hover:bg-yellow-700 text-white"
          >
            Edit
          </VButton>
          <VDeletePostButton 
            :id="post.id" 
            @deleted="handleDeleted"
          />
        </div>
      </div>
    </div>
  </div>
</template>