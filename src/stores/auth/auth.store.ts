import type { LoginRequest } from '@/interfaces/auth.interface';
import type { CommonResponseInterface } from '@/interfaces/common.response.interface';
import type { CurrentUser } from '@/interfaces/profile.interface';
import { defineStore } from 'pinia';
import axios from 'axios';
import { toast } from 'vue-sonner';

import {
    setLocalStorage,
    clearLocalStorage,
    getLocalStorage
} from '@/lib/auth';

const basePostUrl = import.meta.env.VITE_API_URL + '/auth';

export const useAuthStore = defineStore('auth', {
    state: () => {
        // Initialize from localStorage on store creation
        const storedUser = getLocalStorage<CurrentUser>('user');
        const storedToken = getLocalStorage<string>('token');
        
        return {
            user: storedUser,
            token: storedToken,
            loading: false,
            error: null as string | null,
        };
    },

    actions: {
        // user login
        async login(payload: LoginRequest) {
            try {
                this.loading = true;
                const response = await axios.post<CommonResponseInterface<{ token: string } & CurrentUser>>(`${basePostUrl}/login`, payload);

                const respData = response.data.data;

                // Clear any existing data first
                clearLocalStorage();

                // Extract token and user data
                this.token = respData.token;
                
                // Create a proper user object with all required fields
                const userData = {
                    id: respData.id,
                    username: respData.username,
                    roleName: respData.roleName,
                    name: respData.name,
                    email: respData.email,
                    nickname: respData.nickname || respData.name // Fallback to name if nickname not provided
                };
                
                this.user = userData;

                // Store token and complete user data in LocalStorage
                setLocalStorage('token', this.token);
                setLocalStorage('user', userData);

                toast.success(response.data.message || 'Login successful');
                this.error = null;
            } catch (error) {
                this.error = error instanceof Error ? error.message : 'Unknown error';
                toast.error(error instanceof Error ? error.message : 'Error saat memuat post: ${this.error}');
            } finally {
                this.loading = false;
            }
        },

        async logout() {
            try {
                this.loading = true;

                clearLocalStorage();
                this.user = null;
                this.token = null;

                toast.success('Logout successful');
                this.error = null;
            } catch (error) {
                this.error = error instanceof Error ? error.message : 'Unknown error';
                toast.error(`Error saat logout: ${this.error}`);
            } finally {
                this.loading = false;
            }
        },
    },

});