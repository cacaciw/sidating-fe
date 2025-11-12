<script setup lang="ts">
defineEmits(['click'])
</script>

<template>
  <button class="v-button" @click="$emit('click', $event)">
    <slot></slot>
  </button>
</template>

<style scoped>
@reference "@/assets/main.css";

.v-button {
  @apply w-full text-lg font-semibold hover:text-white py-1 rounded-2xl;
}
</style>