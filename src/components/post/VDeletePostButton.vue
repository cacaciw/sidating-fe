<script setup lang="ts">
import { defineProps, defineEmits } from 'vue'
import { usePostStore } from '@/stores/post/post.store'
import VButton from '@/components/common/VButton.vue'
import { toast } from 'vue-sonner'

const props = defineProps<{ id: string }>()
const emit = defineEmits<{ (e: 'deleted'): void }>()

const postStore = usePostStore()

const handleDelete = async () => {
  const confirmed = window.confirm('Are you sure you want to delete this post? This action cannot be undone.')
  if (!confirmed) return

  try {
    const removed = await postStore.deletePost(props.id)
    if (removed) {
      toast.success('Post deleted successfully')
      emit('deleted')
    } else {
      toast.error('Failed to delete post')
    }
  } catch (error) {
    console.error('Error deleting post:', error)
    toast.error('An error occurred while deleting the post')
  }
}
</script>

<template>
  <VButton @click="handleDelete" class="bg-red-600 hover:bg-red-700 text-white">Hapus</VButton>
</template>
