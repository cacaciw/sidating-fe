<script setup lang="ts">
import { reactive } from 'vue'
import { useRouter } from 'vue-router'
import VInput from '@/components/common/VInput.vue'
import VTextArea from '@/components/common/VTextArea.vue'
import VButton from '@/components/common/VButton.vue'
import type { PropType } from 'vue'
import type { PostRequest } from '@/interfaces/post.interface'

const router = useRouter()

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
      <VButton 
        type="button"
        @click="router.back()"
        class="bg-slate-600 hover:bg-slate-700 text-white"
      >
        Kembali
      </VButton>
      <VButton type="submit" class="bg-pink-600 hover:bg-pink-700 text-white">
        {{ isEdit ? 'Update' : 'Simpan' }}
      </VButton>
    </div>
  </form>
</template>]]>