<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { usePostStore } from '@/stores/post/post.store'
import VButton from '@/components/common/VButton.vue'
import type { Post } from '@/interfaces/post.interface'
import { toast } from 'vue-sonner'
import VLikeButton from '@/components/post/VLikeButton.vue'
import VDeletePostButton from '@/components/post/VDeletePostButton.vue'
import ReplySection from '@/components/reply/ReplySection.vue'
import { canEditPost, canDeletePost, getCurrentUser } from '@/lib/rbac'

const route = useRoute()
const router = useRouter()
const postStore = usePostStore()
const post = ref<Post | null>(null)
const currentUser = computed(() => getCurrentUser())

const canEdit = computed(() => post.value && canEditPost(post.value.userId))
const canDelete = computed(() => post.value && canDeletePost(post.value.userId))
const postId = computed(() => route.params.id as string)

const fetchPost = async () => {
  const postId = route.params.id as string
  const fetchedPost = await postStore.getPostById(postId)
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
        <h1 class="text-pink-600 font-bold text-xl">Detail Post</h1>
        <div class="flex gap-2">
          <VButton @click="router.back()" class="bg-slate-600 hover:bg-slate-700 text-white">
            Kembali
          </VButton>
          <VButton 
            v-if="canEdit"
            @click="router.push(`/posts/edit/${post.id}`)" 
            class="bg-yellow-600 hover:bg-yellow-700 text-white"
          >
            Edit
          </VButton>
          <VDeletePostButton 
            v-if="canDelete"
            :id="post.id" 
            @deleted="handleDeleted" 
          />
        </div>
      </div>

      <img :src="post.imageUrl" :alt="post.caption" class="w-full rounded-lg object-cover max-h-[600px]" />

      <div class="grid grid-cols-2 gap-4 mt-4">
        <div class="flex flex-col gap-2">
          <div>
            <span class="font-bold">User ID:</span>
            <span class="ml-2">{{ post.userId }}</span>
          </div>
          <div>
            <span class="font-bold">Caption:</span>
            <p class="mt-1 text-gray-700">{{ post.caption }}</p>
          </div>
          <div>
            <span class="font-bold">Total Likes:</span>
            <span class="ml-2">{{ post.likes?.length || 0 }}</span>
          </div>
        </div>
        
        <div class="flex flex-col gap-2">
          <div>
            <span class="font-bold">Dibuat Pada:</span>
            <p class="mt-1 text-gray-700">{{ new Date(post.createdAt).toLocaleString('id-ID', { 
              weekday: 'long', 
              year: 'numeric', 
              month: 'long', 
              day: 'numeric', 
              hour: '2-digit', 
              minute: '2-digit' 
            }) }}</p>
          </div>
          <div>
            <span class="font-bold">User yang Like:</span>
            <p class="mt-1 text-gray-700">{{ post.likes?.length ? post.likes.join(', ') : 'Belum ada yang like' }}</p>
          </div>
        </div>
      </div>

      <div class="flex items-center gap-2 mt-4">
        <VLikeButton 
          :id="post.id" 
          :user-id="currentUser?.id || ''" 
          :initial-count="post.likes?.length || 0" 
          :liked="post.likes?.includes(currentUser?.id || '')" 
        />
      </div>

      <!-- Reply Section -->
      <div class="mt-8 pt-8 border-t border-gray-200">
        <ReplySection :postId="postId" />
      </div>
    </div>
  </main>
</template>