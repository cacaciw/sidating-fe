<script setup lang="ts">
import { useRouter } from 'vue-router'
import { postService } from '@/services/post.service'
import VPostForm from '@/components/post/VPostForm.vue'
import type { PostRequest } from '@/interfaces/post.interface'
import { toast } from 'vue-sonner'

const router = useRouter()

const createPost = async (data: PostRequest) => {
  try {
    await postService.createPost(data)
    toast.success('Post created successfully')
    router.push('/posts')
  } catch (error) {
    toast.error('Failed to create post')
  }
}
</script>

<template>
  <main class="w-full min-h-screen bg-pink-500/20 pt-24 py-10 px-4 overflow-y-auto">
    <div class="mx-auto w-full max-w-3xl bg-white shadow-lg rounded-2xl p-6 md:p-8 flex flex-col gap-4">
      <h1 class="text-pink-600 font-bold text-xl">Create New Post</h1>
      <VPostForm :action="createPost" />
    </div>
  </main>
</template>
