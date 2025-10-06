<script setup lang="ts">
import VDropdown from '@/components/common/VDropdown.vue'

const emit = defineEmits<{
  (e: 'sort', value: string): void
}>()

const sortOptions = [
  { label: 'Newest First', value: 'desc' },
  { label: 'Oldest First', value: 'asc' }
]
</script>

<template>
  <VDropdown label="Sort Posts">
    <button
      v-for="option in sortOptions"
      :key="option.value"
      class="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
      @click="emit('sort', option.value)"
    >
      {{ option.label }}
    </button>
  </VDropdown>
</template>]]>