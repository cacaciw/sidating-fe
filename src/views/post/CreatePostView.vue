<script setup lang="ts">
import { useRouter } from 'vue-router'
import { usePostStore } from '@/stores/post/post.store'
import VPostForm from '@/components/post/VPostForm.vue'
import type { PostRequest } from '@/interfaces/post.interface'
import { toast } from 'vue-sonner'

const router = useRouter()
const postStore = usePostStore()

const createPost = async (data: PostRequest) => {
  try {
    // Backend will automatically use current user's ID from JWT token
    // So we don't need to send userId in the request
    const result = await postStore.createPost({
      imageUrl: data.imageUrl,
      caption: data.caption,
    })
    
    if (result) {
      toast.success('Post created successfully')
      router.push('/posts')
    } else {
      toast.error('Failed to create post')
    }
  } catch (error) {
    console.error('Error creating post:', error)
    toast.error('Failed to create post')
  }
}
</script>

<template>
  <main class="w-full min-h-screen bg-pink-500/20 pt-24 py-10 px-4 overflow-y-auto">
    <div class="mx-auto w-full max-w-3xl bg-white shadow-lg rounded-2xl p-6 md:p-8 flex flex-col gap-4">
      <h1 class="text-pink-600 font-bold text-xl">Tambah Post</h1>
      <VPostForm :action="createPost" />
    </div>
  </main>
</template>
