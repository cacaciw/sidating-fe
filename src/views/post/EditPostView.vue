<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { usePostStore } from '@/stores/post/post.store'
import type { Post, PostRequest } from '@/interfaces/post.interface'
import VPostForm from '@/components/post/VPostForm.vue'
import { toast } from 'vue-sonner'
import { canEditPost } from '@/lib/rbac'

const route = useRoute()
const router = useRouter()
const postStore = usePostStore()
const post = ref<Post | null>(null)

const id = route.params.id as string

const fetchPost = async () => {
  const fetchedPost = await postStore.getPostById(id)
  if (!fetchedPost) {
    toast.error('Post not found')
    router.replace('/posts')
    return
  }
  
  // Check authorization: User can only edit their own posts
  if (!canEditPost(fetchedPost.userId)) {
    toast.error('You are not authorized to edit this post')
    router.replace('/posts')
    return
  }
  
  post.value = fetchedPost
}

const updatePost = async (bodyRequest: PostRequest) => {
  const result = await postStore.updatePost(id, bodyRequest)
  if (result) {
    toast.success('Post updated successfully')
    router.push('/posts')
  } else {
    toast.error('Failed to update post')
  }
}

onMounted(fetchPost)
</script>

<template>
  <main class="w-full min-h-screen bg-pink-500/20 pt-24 py-10 px-4">
    <div class="container mx-auto max-w-3xl">
      <h1 class="text-2xl font-bold text-pink-600 mb-6">Edit Post</h1>
      <VPostForm 
        v-if="post" 
        :initialData="post" 
        :action="updatePost"
        :isEdit="true"
      />
    </div>
  </main>
</template>
