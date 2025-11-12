import type { UserProfile, UserProfileRequest } from '@/interfaces/profile.interface';
import { defineStore } from 'pinia'
import axios from "axios";
import { toast } from 'vue-sonner';
import type { CommonResponseInterface } from '@/interfaces/common.response.interface';
import { getAuthToken, clearLocalStorage } from '@/lib/auth';
import type { CurrentUser } from '@/interfaces/profile.interface';

function splitToArray(value: string | null | undefined) {
    if (!value) return [] as string[];
    return value.split(',').map(s => s.trim()).filter(Boolean);
}

function mapDtoToUserProfile(dto: any): UserProfile {
    return {
        id: String(dto.id),
        name: dto.name ?? '',
        nickname: dto.nickname ?? '',
        birthdate: dto.birthdate ? new Date(dto.birthdate) : (dto.birthDate ? new Date(dto.birthDate) : new Date()),
        hobbies: splitToArray(dto.hobbies),
        gender: dto.gender ?? '',
        location: dto.location ?? '',
        bio: dto.bio ?? '',
        email: dto.email ?? '',
        phoneNumber: dto.phoneNumber ?? '',
        createdAt: dto.createdAt ? new Date(dto.createdAt) : (dto.createdAt ? new Date(dto.createdAt) : new Date()),
        updatedAt: dto.updatedAt ? new Date(dto.updatedAt) : new Date(),
        interests: splitToArray(dto.interests),
        isActive: !!dto.isActive,
    } as UserProfile;
}

const baseUserProfileUrl = (import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8080/api') + '/profile';

export const useUserProfileStore = defineStore('userProfile', {
    state: () => ({
        profiles: [] as UserProfile[],
        loading: false,
        error: null as null | string,
    }),
    actions: {
        async fetchProfiles() {
            this.loading = true;
            this.error = null;
            const token = getAuthToken();

            try {
                const response = await axios.get<CommonResponseInterface<any[]>>(baseUserProfileUrl, {
                    headers: {
                        Authorization: token ? `Bearer ${token}` : undefined
                    }
                });
                // Map backend DTOs to frontend UserProfile shape
                this.profiles = (response.data.data || []).map(mapDtoToUserProfile);
                if (this.profiles.length === 0) {
                    toast.warning('Data profil kosong')
                }
                else {
                    toast.success('Data profil berhasil dimuat')
                }
                return response.data.data;
            } catch (error) {
                if (axios.isAxiosError(error) && error.response){
                    // Auth errors will be handled by component
                    const status = error.response.status;
                    if (status === 401 || status === 403) {
                        clearLocalStorage();
                        toast.error('Authentication error, please log in again');
                        throw { status, message: 'Authentication error' };
                    }
                }
                this.error = error instanceof Error ? error.message : 'Unknown error';
                toast.error(`Error saat memuat profil: ${this.error}`);
            } finally {
                this.loading = false;
            }
        },

        async getProfileById(profileId: string) {
            this.loading = true;
            this.error = null;
            const token = getAuthToken();
            try {
                const response = await axios.get<CommonResponseInterface<any>>(`${baseUserProfileUrl}/${profileId}`, {
                    headers: {
                        Authorization: token ? `Bearer ${token}` : undefined
                    }
                });
                return response.data.data ? mapDtoToUserProfile(response.data.data) : null;
            } catch (error) {
                if (axios.isAxiosError(error) && error.response) {
                    const status = error.response.status;
                    if (status === 401 || status === 403) {
                        clearLocalStorage();
                        toast.error('Authentication error, please log in again');
                        throw { status, message: 'Authentication error' };
                    }
                    // show server-provided message when available
                    const serverMsg = (error.response.data && (error.response.data as any).message) || null;
                    if (serverMsg) {
                        toast.error(serverMsg);
                    }
                }
                this.error = error instanceof Error ? error.message : 'Unknown error';
                toast.error(`Error saat memuat profil: ${this.error}`);
                return null;
            } finally {
                this.loading = false;
            }
        },

        async createProfile(profileData: UserProfileRequest & { roleName?: string }) {
            this.loading = true;
            this.error = null;
            const token = getAuthToken();
            try {
                // Format the data to match backend expectations
                // Convert empty string birthdate to null
                let birthdateValue: string | null = profileData.birthdate || null;
                if (birthdateValue === '') {
                    birthdateValue = null;
                }

                const requestPayload: any = {
                    name: profileData.name?.trim() || '',
                    nickname: profileData.nickname?.trim() || '',
                    username: profileData.username?.trim() || '',
                    password: profileData.password || '',
                    email: profileData.email?.trim() || '',
                    phoneNumber: profileData.phoneNumber?.trim() || '',
                    birthdate: birthdateValue, // Backend expects LocalDate string or null
                    hobbies: profileData.hobbies || [],
                    interests: profileData.interests || [],
                    gender: profileData.gender || '',
                    location: profileData.location?.trim() || '',
                    bio: profileData.bio?.trim() || '',
                    isActive: true
                };

                // Backend expects role as an object with roleName property
                if (profileData.roleName) {
                    requestPayload.role = {
                        roleName: profileData.roleName
                    };
                } else {
                    // Default to 'User' role if not specified
                    requestPayload.role = {
                        roleName: 'User'
                    };
                }

                console.log('Creating profile with payload:', requestPayload);
                console.log('API URL:', `${baseUserProfileUrl}/create`);

                const response = await axios.post<CommonResponseInterface<any>>(`${baseUserProfileUrl}/create`, requestPayload, {
                    headers: {
                        Authorization: token ? `Bearer ${token}` : undefined,
                        'Content-Type': 'application/json',
                        'Accept': 'application/json'
                    },
                    maxRedirects: 0, // Don't follow redirects - if we get redirected, it's an error
                    validateStatus: function (status) {
                        // Accept 2xx status codes
                        return status >= 200 && status < 300;
                    }
                });
                
                console.log('Response received:', {
                    status: response.status,
                    statusText: response.statusText,
                    headers: response.headers,
                    data: response.data
                });
                
                // Check Content-Type header
                const contentType = response.headers['content-type'] || '';
                console.log('Response Content-Type:', contentType);
                
                // Check if response is HTML (indicating wrong endpoint or redirect)
                const responseText = typeof response.data === 'string' ? response.data : JSON.stringify(response.data);
                if (responseText.trim().startsWith('<!DOCTYPE') || responseText.trim().startsWith('<html') || !contentType.includes('application/json')) {
                    console.error('Received HTML instead of JSON. Possible endpoint mismatch or redirect.');
                    console.error('Full response:', response.data);
                    toast.error('Server returned HTML instead of JSON. The API endpoint may be incorrect or there was a server error.');
                    this.error = 'Invalid server response format - received HTML instead of JSON';
                    // Throw error to trigger catch block
                    throw new Error('Server returned HTML instead of JSON. Check if the backend is running and the endpoint is correct.');
                }
                
                // Parse JSON response
                let responseData: CommonResponseInterface<any>;
                if (typeof response.data === 'string') {
                    try {
                        responseData = JSON.parse(response.data);
                    } catch (e) {
                        console.error('Failed to parse JSON response:', e);
                        toast.error('Invalid JSON response from server');
                        return undefined;
                    }
                } else {
                    responseData = response.data;
                }
                
                if (response.status === 201) {
                    console.log('Profile created successfully:', responseData.data);
                    const created = mapDtoToUserProfile(responseData.data)
                    this.profiles.push(created);
                    toast.success('Profil berhasil dibuat')
                    return created;
                }
                else {
                    console.warn('Unexpected response status:', response.status);
                    const errorMessage = responseData?.message || 'Data tidak valid atau ada kesalahan pada permintaan.'
                    toast.warning(`Gagal membuat profil: ${errorMessage}`)
                    console.error('Response data:', responseData)
                    return undefined;
                }
            }
            catch (error) {
                console.error('Create profile error:', error);
                if (axios.isAxiosError(error)) {
                    // Check for redirect errors (302, etc.)
                    if (error.response && (error.response.status === 302 || error.response.status === 301)) {
                        const location = error.response.headers.location || '';
                        console.error('Redirect detected:', location);
                        this.error = 'Request was redirected. The endpoint may require authentication or there is a configuration issue.';
                        toast.error('Registration endpoint is redirecting. Please check backend security configuration.');
                        return undefined;
                    }
                    
                    if (error.response) {
                        // Server responded with error status
                        const status = error.response.status;
                        console.error('Error response:', {
                            status,
                            statusText: error.response.statusText,
                            data: error.response.data,
                            headers: error.response.headers
                        });
                        
                        // Show server validation error messages
                        if (status === 400 && error.response.data?.message) {
                            this.error = error.response.data.message;
                            toast.error(`Error: ${error.response.data.message}`);
                        } else if (status === 401 || status === 403) {
                            // Auth errors - let component handle navigation
                            this.error = error.response.data?.message || 'Authentication error';
                            toast.error(this.error || 'Authentication error');
                            // Return error code so component can handle navigation
                            throw { status, message: this.error };
                        } else {
                            this.error = error.response.data?.message || error.message || 'Unknown error';
                            toast.error(`Error saat membuat profil: ${this.error}`);
                        }
                    } else if (error.request) {
                        // Request was made but no response received
                        console.error('No response received:', error.request);
                        this.error = 'No response from server. Please check your connection.';
                        toast.error(`Error: ${this.error}`);
                    } else {
                        // Error setting up the request
                        console.error('Request setup error:', error.message);
                        this.error = error.message || 'Unknown error';
                        toast.error(`Error saat membuat profil: ${this.error}`);
                    }
                } else {
                    this.error = error instanceof Error ? error.message : 'Unknown error';
                    toast.error(`Error saat membuat profil: ${this.error}`);
                }
                return undefined;
            } finally {
                this.loading = false;
            }
        },

        async updateProfile(profileData: UserProfileRequest) {
            this.loading = true;
            this.error = null;
            const token = getAuthToken();
            try {
                const response = await axios.put<CommonResponseInterface<any>>(`${baseUserProfileUrl}/update`, profileData, {
                    headers: {
                        Authorization: token ? `Bearer ${token}` : undefined
                    }
                });

                if (response.status === 200) {
                    toast.success('Profil berhasil diperbarui')
                    return mapDtoToUserProfile(response.data.data);
                }
                else if (response.status === 400) {
                    toast.warning('Gagal memperbarui profil: Data tidak valid atau ada kesalahan pada permintaan.')
                }
                else if (response.status === 404) {
                    toast.warning('Profil tidak ditemukan: Data profil yang akan diperbarui tidak ditemukan.')
                }
            } catch (error) {
                if (axios.isAxiosError(error) && error.response) {
                    const status = error.response.status;
                    if (status === 401 || status === 403) {
                        clearLocalStorage();
                        toast.error('Authentication error, please log in again');
                        throw { status, message: 'Authentication error' };
                    }
                    const serverMsg = (error.response.data && (error.response.data as any).message) || null;
                    if (serverMsg) {
                        toast.error(serverMsg);
                    }
                }
                this.error = error instanceof Error ? error.message : 'Unknown error';
                toast.error(`Error saat memperbarui profil: ${this.error}`);

            } finally {
                this.loading = false;
            }
        },
        async deleteProfile(profileId: string) {
            console.log('Store deleteProfile called with profileId:', profileId);
            this.loading = true;
            this.error = null;
            try {
                const token = getAuthToken();
                console.log('Making DELETE request to:', `${baseUserProfileUrl}/delete/${profileId}`);
                console.log('Auth token present:', !!token);
                
                const response = await axios.delete<CommonResponseInterface<UserProfile>>(`${baseUserProfileUrl}/delete/${profileId}`, {
                    headers: {
                        Authorization: token ? `Bearer ${token}` : undefined
                    }
                });
                
                console.log('Delete response status:', response.status);
                console.log('Delete response data:', response.data);
                
                if (response.status === 200) {
                    toast.success('Profil berhasil dihapus: Data profil telah berhasil dihapus.');
                    await this.fetchProfiles();
                    return true;
                }
                else if (response.status === 404) {
                    toast.warning('Profil tidak ditemukan: Data profil yang akan dihapus tidak ditemukan.');
                    return false;
                }
                return false;
            } catch (error) {
                console.error('Delete error:', error);
                if (axios.isAxiosError(error)) {
                    console.error('Axios error details:', {
                        message: error.message,
                        response: error.response,
                        status: error.response?.status,
                        data: error.response?.data
                    });
                    
                    if (error.response) {
                        const status = error.response.status;
                        if (status === 401 || status === 403) {
                            clearLocalStorage();
                            toast.error('Authentication error, please log in again');
                            throw { status, message: 'Authentication error' };
                        }
                        const serverMsg = (error.response.data && (error.response.data as any).message) || null;
                        if (serverMsg) {
                            toast.error(serverMsg);
                        } else {
                            this.error = error.message;
                            toast.error(`Error saat menghapus profil: ${this.error}`);
                        }
                    } else {
                        this.error = error.message;
                        toast.error(`Error saat menghapus profil: ${this.error}`);
                    }
                } else {
                    this.error = error instanceof Error ? error.message : 'Unknown error';
                    toast.error(`Error saat menghapus profil: ${this.error}`);
                }
                return false;
            } finally {
                this.loading = false;
            }
        }

    }
})