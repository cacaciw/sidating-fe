<script setup lang="ts">
import { reactive } from 'vue'
import VInput from '@/components/common/VInput.vue'
import VTextArea from '@/components/common/VTextArea.vue'
import VButton from '@/components/common/VButton.vue'
import type { PropType } from 'vue'
import type { PostRequest } from '@/interfaces/post.interface'

const props = defineProps({
  action: {
    type: Function as PropType<(data: PostRequest) => Promise<void>>,
    required: true
  },
  initialData: {
    type: Object as PropType<Partial<PostRequest>>,
    default: () => ({})
  },
  isEdit: {
    type: Boolean,
    default: false
  }
})

const formData = reactive<PostRequest>({
  userId: props.initialData.userId || '',
  imageUrl: props.initialData.imageUrl || '',
  caption: props.initialData.caption || ''
})

const handleSubmit = async () => {
  await props.action(formData)
}
</script>

<template>
  <form @submit.prevent="handleSubmit" class="flex flex-col gap-4">
    <VInput
      v-model="formData.userId"
      id="userId"
      name="userId"
      label="User ID"
      required
    />

    <VInput
      v-model="formData.imageUrl"
      id="imageUrl"
      name="imageUrl"
      label="Image URL"
      required
    />

    <VTextArea
      v-model="formData.caption"
      id="caption"
      name="caption"
      label="Caption"
      required
    />

    <div class="flex justify-end gap-2">
      <VButton type="submit" class="bg-pink-600 hover:bg-pink-700 text-white">
        {{ isEdit ? 'Update' : 'Create' }} Post
      </VButton>
    </div>
  </form>
</template>]]>