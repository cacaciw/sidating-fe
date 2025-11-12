<script setup lang="ts">
import { DataTable } from 'simple-datatables' // UBAH INI - pakai named import
import 'simple-datatables/dist/style.css' // Tambahkan CSS
import VButton from '@/components/common/VButton.vue'
import VDeleteProfileButton from '@/components/profile/VDeleteProfileButton.vue'
import { useUserProfileStore } from '@/stores/profile/profile.store'
import type { UserProfile } from '@/interfaces/profile.interface'
import { ref, onMounted, watch, nextTick } from 'vue'
import { isAdmin, isAuthenticated, getCurrentUser } from '@/lib/rbac'
import { toast } from 'vue-sonner'

const userProfileStore = useUserProfileStore()
const profiles = ref<UserProfile[]>([])
let dt: DataTable | null = null
let clickHandler: ((e: Event) => void) | null = null

const buildDataTable = () => {
  const tableElement = document.getElementById('profiles-table') as HTMLTableElement
  if (tableElement) {
    if (dt) {
      dt.destroy()
      dt = null
    }
    dt = new DataTable(tableElement, {
      searchable: false,
    })
    
    
    setTimeout(() => {
      const wrapper = tableElement.closest('.dataTable-wrapper') || tableElement.parentElement
      if (wrapper && clickHandler) {
        wrapper.removeEventListener('click', clickHandler, true)
      }
      
      clickHandler = (e: Event) => {
        const target = e.target as HTMLElement
        const button = target.closest('button.del-button')
        if (button) {
          const profileId = button.getAttribute('data-profile-id')
          if (profileId) {
            console.log('Delegated click detected on delete button:', profileId)
            e.preventDefault()
            e.stopPropagation()
            deleteProfileById(profileId)
          }
        }
      }
      
      if (wrapper) {
        wrapper.addEventListener('click', clickHandler, true) 
      }
    }, 100)
  }
}

const handleDeleted = async (id: string) => {
  await userProfileStore.fetchProfiles()
  profiles.value = userProfileStore.profiles
  await nextTick()
  buildDataTable()
}


const deleteProfileById = async (profileId: string) => {
  console.log('deleteProfileById called with:', profileId)
  const confirmed = window.confirm('Are you sure you want to delete this profile? This action cannot be undone.')
  if (!confirmed) {
    return
  }
  
  try {
    const ok = await userProfileStore.deleteProfile(profileId)
    if (ok) {
      toast.success('Profile deleted successfully')
      await handleDeleted(profileId)
    } else {
      toast.error('Failed to delete profile')
    }
  } catch (error) {
    console.error('Error deleting profile:', error)
    toast.error('An error occurred while deleting the profile')
  }
}

onMounted(async () => {
  await userProfileStore.fetchProfiles()
  profiles.value = userProfileStore.profiles
  await nextTick()
  buildDataTable()
})

watch(() => userProfileStore.profiles, async () => {
  profiles.value = userProfileStore.profiles
  await nextTick()
  buildDataTable()
}, { deep: true })
</script>
<template>
  <main class="w-full min-h-screen bg-pink-500/20 pt-24 py-10 px-4">
    <div class="mx-auto w-full max-w-6xl bg-white shadow-lg rounded-2xl p-6 md:p-8">
      <div class="flex justify-between items-center mb-6">
        <h1 class="text-pink-600 font-bold text-xl">Daftar Profil</h1>
        <RouterLink to="/profiles/add">
          <VButton class="add-button">Buat Profil Baru</VButton>
        </RouterLink>
      </div>
      
      <div class="overflow-x-auto">
        <table id="profiles-table" class="w-full">
          <thead>
            <tr>
              <th><span class="flex items-center">Nama</span></th>
              <th><span class="flex items-center">Nickname</span></th>
              <th><span class="flex items-center">Email</span></th>
              <th><span class="flex items-center">Aksi</span></th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="p in profiles" :key="p.id" :data-id="p.id">
              <td class="font-medium text-gray-900 whitespace-nowrap">
                {{ p.name }}
              </td>
              <td>{{ p.nickname }}</td>
              <td>{{ p.email }}</td>
              <td class="flex gap-1" @click.stop>
              
                <RouterLink :to="`/profiles/${p.id}`" class="w-full" @click.stop>
                  <VButton class="detail-button">Lihat</VButton>
                </RouterLink>

               
                <RouterLink
                  v-if="isAdmin() || (getCurrentUser() && getCurrentUser()!.id === p.id)"
                  :to="`/profiles/${p.id}/edit`"
                  class="w-full"
                  @click.stop
                >
                  <VButton class="edit-button">Edit</VButton>
                </RouterLink>
                <div v-if="isAdmin()" class="w-full" @click.stop>
                  <VDeleteProfileButton
                    :profileId="p.id"
                    class="w-full"
                    @deleted="handleDeleted"
                  />
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </main>
</template>
<style>

.add-button {
  background-color: rgb(219 39 119);
  color: white;
}
.add-button:hover { background-color: rgb(190 24 93); }
.detail-button {
  background-color: rgb(37 99 235);
  color: white;
}
.detail-button:hover { background-color: rgb(29 78 216); }
.edit-button {
  background-color: rgb(245 158 11);
  color: white;
}
.edit-button:hover { background-color: rgb(217 119 6); }
</style>