<script setup lang="ts">
import { ref, watch, computed } from 'vue'
import { usePostStore } from '@/stores/post/post.store'
import VButton from '@/components/common/VButton.vue'
import { toast } from 'vue-sonner'
import { getCurrentUser, canLikePost } from '@/lib/rbac'

const props = defineProps<{ 
  id: string; 
  userId: string; 
  initialCount: number; 
  liked?: boolean 
}>()

const postStore = usePostStore()
const currentUser = computed(() => getCurrentUser())
const canLike = computed(() => canLikePost() && currentUser.value !== null)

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
  if (!canLike.value || !currentUser.value) {
    toast.error('You must be logged in to like posts')
    return
  }

  try {
    // For User role: Only can like with their own ID
    // For Admin role: Can like any post
    const userId = currentUser.value.id
    const ok = await postStore.likePost(props.id, userId)
    
    if (ok) {
      // Refresh the post to get updated like count
      const updatedPost = await postStore.getPostById(props.id)
      if (updatedPost) {
        likeCount.value = updatedPost.likes?.length || 0
        isLiked.value = updatedPost.likes?.includes(userId) || false
        toast.success(isLiked.value ? 'Liked!' : 'Unliked')
      }
    } else {
      toast.error('Failed to toggle like')
    }
  } catch (error) {
    console.error('Error toggling like:', error)
    toast.error('An error occurred while toggling like')
  }
}
</script>

<template>
  <VButton @click="toggleLike" class="bg-pink-600 hover:bg-pink-700 text-white flex items-center gap-2">
    <span v-if="isLiked">❤️</span>
    <span v-else>🤍</span>
    <span>Like Post</span>
    <span v-if="likeCount > 0">({{ likeCount }})</span>
  </VButton>
</template>
