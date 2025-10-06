<script setup lang="ts">
import { defineProps, defineEmits } from 'vue'
import { postService } from '@/services/post.service'
import VButton from '@/components/common/VButton.vue'
import { toast } from 'vue-sonner'

const props = defineProps<{ id: string }>()
const emit = defineEmits<{ (e: 'deleted'): void }>()

const handleDelete = async () => {
  try {
    const removed = await postService.deletePost(props.id)
    if (removed) {
      toast.success('Post deleted successfully')
      emit('deleted')
    } else {
      toast.error('Failed to delete post')
    }
  } catch (error) {
    toast.error('An error occurred while deleting the post')
  }
}
</script>

<template>
  <VButton @click="handleDelete" class="bg-red-600 hover:bg-red-700 text-white">Delete</VButton>
</template>
