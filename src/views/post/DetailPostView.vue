<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { postService } from '@/services/post.service'
import VButton from '@/components/common/VButton.vue'
import type { Post } from '@/interfaces/post.interface'
import { toast } from 'vue-sonner'
import VLikeButton from '@/components/post/VLikeButton.vue'
import VDeletePostButton from '@/components/post/VDeletePostButton.vue'

const route = useRoute()
const router = useRouter()
const post = ref<Post | null>(null)

const fetchPost = () => {
  const postId = route.params.id as string
  const fetchedPost = postService.getPost(postId)
  if (!fetchedPost) {
    toast.error('Post not found')
    router.push('/posts')
    return
  }
  post.value = fetchedPost
}

const handleDeleted = () => {
  toast.success('Post deleted')
  router.push('/posts')
}

onMounted(fetchPost)
</script>

<template>
  <main class="w-full min-h-screen bg-pink-500/20 pt-24 py-10 px-4 overflow-y-auto" v-if="post">
    <div class="mx-auto w-full max-w-3xl bg-white shadow-lg rounded-2xl p-6 md:p-8 flex flex-col gap-4">
      <div class="flex justify-between items-center">
        <h1 class="text-pink-600 font-bold text-xl">Post Details</h1>
        <div class="flex gap-2">
          <VButton @click="router.back()" class="bg-slate-600 hover:bg-slate-700 text-white">
            Back
          </VButton>
          <VButton @click="router.push(`/posts/edit/${post.id}`)" class="bg-yellow-600 hover:bg-yellow-700 text-white">
            Edit
          </VButton>
          <VDeletePostButton :id="post.id" :confirm="true" @deleted="handleDeleted" />
        </div>
      </div>

      <img :src="post.imageUrl" :alt="post.caption" class="w-full rounded-lg object-cover max-h-[600px]" />

      <div class="flex flex-col gap-2">
        <div class="flex justify-between items-center">
          <span class="font-bold text-lg">{{ post.userId }}</span>
          <span class="text-gray-500">{{ new Date(post.createdAt).toLocaleDateString() }}</span>
        </div>

        <p class="text-gray-700">{{ post.caption }}</p>

        <div class="flex items-center gap-2 mt-2">
          <VLikeButton :id="post.id" user-id="currentUser" :initial-count="post.likes?.length || 0" :liked="post.likes?.includes('currentUser')" />
        </div>
      </div>
    </div>
  </main>
</template>