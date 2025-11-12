import { defineStore } from 'pinia'
import axios from 'axios'
import { toast } from 'vue-sonner'
import type { Post, PostRequest } from '@/interfaces/post.interface'
import type { CommonResponseInterface } from '@/interfaces/common.response.interface'
import { getAuthToken } from '@/lib/auth'

const basePostsUrl = (import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8080/api') + '/posts'

export const usePostStore = defineStore('post', {
  state: () => ({
    posts: [] as Post[],
    loading: false,
    error: null as string | null,
  }),
  actions: {
    async fetchPosts(params?: { userId?: string; date?: string }) {
      this.loading = true
      this.error = null
      const token = getAuthToken()
      try {
        const url = new URL(basePostsUrl)
        if (params?.userId) url.searchParams.set('userId', params.userId)
        if (params?.date) url.searchParams.set('date', params.date)
        const res = await axios.get<CommonResponseInterface<any[]>>(url.toString(), {
          headers: {
            Authorization: token ? `Bearer ${token}` : undefined,
            'Content-Type': 'application/json',
            'Accept': 'application/json'
          }
        })
        this.posts = (res.data.data ?? []).map(dto => ({
          id: dto.id,
          userId: dto.userProfileId,
          userName: dto.userProfileName,
          imageUrl: dto.imageUrl,
          caption: dto.caption,
          createdAt: new Date(dto.createdAt),
          likes: dto.likes ?? [],
        }))
        return this.posts
      } catch (e: any) {
        this.error = e?.message ?? 'Unknown error'
        toast.error(`Gagal memuat posts: ${this.error}`)
      } finally {
        this.loading = false
      }
    },

    async getPostById(id: string) {
      this.loading = true
      this.error = null
      const token = getAuthToken()
      try {
        const res = await axios.get<CommonResponseInterface<any>>(`${basePostsUrl}/${id}`, {
          headers: {
            Authorization: token ? `Bearer ${token}` : undefined,
            'Content-Type': 'application/json',
            'Accept': 'application/json'
          }
        })
        const dto = res.data.data
        if (!dto) return undefined
        const post: Post = {
          id: dto.id,
          userId: dto.userProfileId,
          userName: dto.userProfileName,
          imageUrl: dto.imageUrl,
          caption: dto.caption,
          createdAt: new Date(dto.createdAt),
          likes: dto.likes ?? [],
        }
        return post
      } catch (e: any) {
        if (e?.response?.status === 404) return undefined
        this.error = e?.message ?? 'Unknown error'
        toast.error(`Gagal memuat detail post: ${this.error}`)
        return undefined
      } finally {
        this.loading = false
      }
    },

    async createPost(payload: { imageUrl: string; caption: string }) {
      this.loading = true
      this.error = null
      const token = getAuthToken()
      try {
        const res = await axios.post<CommonResponseInterface<any>>(`${basePostsUrl}/create`, {
          imageUrl: payload.imageUrl,
          caption: payload.caption,
          isActive: true,
        }, {
          headers: {
            Authorization: token ? `Bearer ${token}` : undefined,
            'Content-Type': 'application/json',
            'Accept': 'application/json'
          }
        })
        
        if (res.status === 200 || res.status === 201) {
          const dto = res.data.data
          if (!dto) {
            toast.warning('Post dibuat tetapi data tidak dikembalikan')
            return undefined
          }
          
          const post: Post = {
            id: dto.id,
            userId: dto.userProfileId,
            userName: dto.userProfileName,
            imageUrl: dto.imageUrl,
            caption: dto.caption,
            createdAt: new Date(dto.createdAt),
            likes: dto.likes ?? [],
          }
          this.posts.unshift(post)
          toast.success('Post berhasil dibuat')
          return post
        } else if (res.status === 400) {
          toast.warning('Gagal membuat post: Data tidak valid atau ada kesalahan pada permintaan.')
          return undefined
        }
      } catch (e: any) {
        const msg = e?.response?.data?.message ?? e?.message
        toast.error(msg ?? 'Gagal membuat post')
        this.error = msg
        return undefined
      } finally {
        this.loading = false
      }
    },

    async updatePost(id: string, payload: Partial<PostRequest>) {
        this.loading = true
        this.error = null
        const token = getAuthToken()
        try {
          const res = await axios.put<CommonResponseInterface<any>>(`${basePostsUrl}/update`, {
            id: id, 
            imageUrl: payload.imageUrl,
            caption: payload.caption,
            isActive: payload.isActive ?? true,
          }, {
            headers: {
              Authorization: token ? `Bearer ${token}` : undefined,
              'Content-Type': 'application/json',
              'Accept': 'application/json'
            }
          })
      
          if (res.status === 200) {
            const dto = res.data.data
            if (!dto) {
              toast.warning('Post diperbarui tetapi data tidak dikembalikan')
              return undefined
            }
      
            const updated: Post = {
              id: dto.id,
              userId: dto.userProfileId,
              userName: dto.userProfileName,
              imageUrl: dto.imageUrl,
              caption: dto.caption,
              createdAt: new Date(dto.createdAt),
              likes: dto.likes ?? [],
            }
      
            const idx = this.posts.findIndex(p => p.id === id)
            if (idx !== -1) this.posts[idx] = updated
            toast.success('Post berhasil diperbarui')
            return updated
          } else if (res.status === 400) {
            toast.warning('Gagal memperbarui post: Data tidak valid atau ada kesalahan pada permintaan.')
            return undefined
          } else if (res.status === 404) {
            toast.warning('Post tidak ditemukan: Data post yang akan diperbarui tidak ditemukan.')
            return undefined
          }
        } catch (e: any) {
          const msg = e?.response?.data?.message ?? e?.message
          toast.error(msg ?? 'Gagal memperbarui post')
          this.error = msg
          return undefined
        } finally {
          this.loading = false
        }
      },

    async deletePost(id: string) {
      this.loading = true
      this.error = null
      const token = getAuthToken()
      try {
        const res = await axios.delete<CommonResponseInterface<null>>(`${basePostsUrl}/delete`, {
          data: { id },
          headers: {
            Authorization: token ? `Bearer ${token}` : undefined,
            'Content-Type': 'application/json',
            'Accept': 'application/json'
          }
        })
        if (res.status === 200) {
          this.posts = this.posts.filter(p => p.id !== id)
          toast.success('Post berhasil dihapus')
          return true
        } else if (res.status === 404) {
          toast.warning('Post tidak ditemukan: Data post yang akan dihapus tidak ditemukan.')
          return false
        }
        return false
      } catch (e: any) {
        const msg = e?.response?.data?.message ?? e?.message
        toast.error(msg ?? 'Gagal menghapus post')
        this.error = msg
        return false
      } finally {
        this.loading = false
      }
    },

    async likePost(postId: string, userId: string) {
        this.error = null
        const token = getAuthToken()
        const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
        if (!uuidRegex.test(postId) || !uuidRegex.test(userId)) {
          toast.error('Invalid ID format')
          return false
        }
      
        try {
          const res = await axios.post(`${basePostsUrl}/like`, {
            id: postId,
            userProfileId: userId,
          }, {
            headers: {
              Authorization: token ? `Bearer ${token}` : undefined,
              'Content-Type': 'application/json',
              'Accept': 'application/json'
            }
          })
      
          if (res.status === 200) {
            // Re-fetch the post from backend to get updated likes
            const updatedPost = await this.getPostById(postId)
            if (updatedPost) {
              const idx = this.posts.findIndex(p => p.id === postId)
              if (idx !== -1) this.posts[idx] = updatedPost
            }
            return true
          }
          return false
        } catch (e: any) {
          toast.error(e?.response?.data?.message ?? 'Failed to like post')
          return false
        }
      },
      
    }
  })
  