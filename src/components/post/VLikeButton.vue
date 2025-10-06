<script setup lang="ts">
import { ref, watch, defineProps } from 'vue'
import { postService } from '@/services/post.service'
import VButton from '@/components/common/VButton.vue'
import { toast } from 'vue-sonner'

const props = defineProps<{ 
  id: string; 
  userId: string; 
  initialCount: number; 
  liked?: boolean 
}>()

const likeCount = ref(props.initialCount)
const isLiked = ref(!!props.liked)

// Watch for changes in initialCount to update the local state
watch(() => props.initialCount, (newCount) => {
  likeCount.value = newCount
})

// Watch for changes in liked prop to update the local state
watch(() => props.liked, (newLiked) => {
  isLiked.value = !!newLiked
})

const toggleLike = async () => {
  try {
    const ok = postService.likePost(props.id, props.userId)
    if (ok) {
      isLiked.value = !isLiked.value
      likeCount.value = isLiked.value ? likeCount.value + 1 : Math.max(0, likeCount.value - 1)
      toast.success(isLiked.value ? 'Liked!' : 'Unliked')
    } else {
      toast.error('Failed to toggle like')
    }
  } catch (error) {
    toast.error('An error occurred while toggling like')
  }
}
</script>

<template>
  <VButton @click="toggleLike" class="bg-pink-600 hover:bg-pink-700 text-white">
    <span v-if="isLiked">💖</span>
    <span v-else>🤍</span>
    <span class="ml-2">{{ likeCount }}</span>
  </VButton>
</template>
