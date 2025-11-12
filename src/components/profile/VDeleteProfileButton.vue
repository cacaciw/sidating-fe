<script setup lang="ts">
import VButton from '../common/VButton.vue'
import { useUserProfileStore } from '@/stores/profile/profile.store'
import { toast } from 'vue-sonner'

const emit = defineEmits(['deleted'])

const { profileId } = defineProps({
  profileId: {
    type: String,
    required: true,
  },
})

const userProfileStore = useUserProfileStore()

const deleteProfile = async (event?: Event) => {
  console.log('=== DELETE BUTTON CLICKED ===', profileId)
  
  if (event) {
    event.preventDefault()
    event.stopPropagation()
  }

  // Confirmation dialog
  const confirmed = window.confirm('Are you sure you want to delete this profile? This action cannot be undone.')
  
  if (!confirmed) {
    return
  }

  console.log('Delete confirmed, calling store.deleteProfile...', profileId)
  
  try {
    const ok = await userProfileStore.deleteProfile(profileId)
    console.log('Store deleteProfile returned:', ok)
    if (ok) {
      toast.success('Profile deleted successfully')
      emit('deleted', profileId)
    } else {
      toast.error('Failed to delete profile')
    }
  } catch (error) {
    console.error('Error deleting profile:', error)
    toast.error('An error occurred while deleting the profile')
  }
}

// Also expose method for direct call
defineExpose({
  deleteProfile
})
</script>

<template>
  <button 
    type="button"
    @click="deleteProfile" 
    @mousedown.stop
    @mouseup.stop
    class="del-button"
    :data-profile-id="profileId"
    :data-testid="`delete-btn-${profileId}`"
  >
    Hapus
  </button>
</template>

<style scoped>
/* simple local styles to avoid Tailwind @apply in SFC */
.del-button {
  background-color: rgb(190 18 60);
  color: white;
  width: 100%;
  text-align: center;
  padding: 0.25rem 0.5rem;
  border: none;
  border-radius: 0.25rem;
  cursor: pointer;
  font-size: 0.875rem;
  font-weight: 500;
  transition: background-color 0.2s;
}
.del-button:hover { 
  background-color: rgb(153 27 27); 
}
.del-button:active {
  background-color: rgb(127 29 29);
}
</style>
