<script setup lang="ts">
import { ref, onMounted, reactive } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { postService } from '@/services/post.service'
import type { Post, PostRequest } from '@/interfaces/post.interface'
import VPostForm from '@/components/post/VPostForm.vue'
import { toast } from 'vue-sonner'

const route = useRoute()
const router = useRouter()
const post = ref<Post | null>(null)

const id = route.params.id as string
const existing = postService.getPost(id)

if (!existing) {
    router.replace('/posts')
    throw new Error('Post not found')
}

post.value = existing

const postModel = reactive<PostRequest>({
    id: existing.id,
    userId: existing.userId,
    imageUrl: existing.imageUrl,
    caption: existing.caption,
    createdAt: existing.createdAt,
    likes: [...existing.likes]
})

const updatePost = async (bodyRequest: PostRequest) => {
    if (await postService.updatePost(id, bodyRequest)) {
        toast.success('Post updated successfully')
    } else {
        toast.error('Failed to update profile')
    }

    router.push('/posts')
}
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
