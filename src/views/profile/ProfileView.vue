<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { DataTable } from 'simple-datatables' // UBAH INI - pakai named import
import 'simple-datatables/dist/style.css' // Tambahkan CSS
import VButton from '@/components/common/VButton.vue'
import VDeleteProfileButton from '@/components/profile/VDeleteProfileButton.vue'
import { profileService } from '@/services/profile.service'

const profiles = ref(profileService.getAllProfiles())
let dt: DataTable | null = null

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
  }
}

const handleDeleted = async (id: string) => {
  profiles.value = profiles.value.filter(p => p.id !== id)
  
  if (dt) {
    const row = document.querySelector('#profiles-table tr[data-id="${id}"]')
    if (row) {
      dt.rows().remove(row as HTMLTableRowElement)
    }
  }
}

onMounted(() => {
  buildDataTable()
})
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
              <td class="flex gap-1">
                <RouterLink :to="`/profiles/${p.id}`" class="w-full">
                  <VButton class="detail-button">Lihat</VButton>
                </RouterLink>
                <RouterLink :to="`/profiles/${p.id}/edit`" class="w-full">
                  <VButton class="edit-button">Edit</VButton>
                </RouterLink>
                <VDeleteProfileButton
                  :profileId="p.id"
                  class="w-full"
                  @deleted="handleDeleted"
                />
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </main>
</template>
<style>
@reference "@/assets/main.css";
.add-button { @apply bg-pink-600 hover:bg-pink-800 text-white; }
.detail-button { @apply bg-blue-600 hover:bg-blue-800 text-white; }
.edit-button { @apply bg-yellow-400 hover:bg-yellow-600 text-white; }
</style>