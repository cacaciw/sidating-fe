import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import ProfileView from '../views/profile/ProfileView.vue'
import DetailProfileView from '../views/profile/DetailProfileView.vue'
import CreateProfileView from '../views/profile/CreateProfileView.vue'
import EditProfileView from '../views/profile/EditProfileView.vue'
import CreatePostView from '../views/post/CreatePostView.vue'
import LoginView from '../views/auth/LoginView.vue'
import RegisterView from '../views/auth/RegisterView.vue'

import PostView from '../views/post/PostView.vue'
import DetailPostView from '../views/post/DetailPostView.vue'
import EditPostView from '../views/post/EditPostView.vue'

// --- Tambahkan Import untuk Helper dan Toast di Sini ---
import { isAuthenticated } from '@/lib/auth';
import { isAdmin, canAccessProfile } from '@/lib/rbac';
import { toast } from 'vue-sonner'; // Pastikan Anda mengimport toast dari library yang Anda gunakan
// --------------------------------------------------------

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/login',
      name: 'login',
      component: LoginView
    },
    {
      path: '/register',
      name: 'register',
      component: RegisterView
    },
    {
      path: '/',
      name: 'home',
      component: HomeView,
    },
    {
      path: '/profiles',
      name: 'profile',
      component: ProfileView,
    },
    {
      path: '/profiles/:id',
      name: 'detail-profile',
      component: DetailProfileView,
    },
    {
      path: '/profiles/add',
      name: 'create-profile',
      component: CreateProfileView,
    },
    {
      path: '/profiles/:id/edit',
      name: 'edit-profile',
      component: EditProfileView,
    },
    {
      path: '/posts',
      name: 'posts',
      component: PostView,
    },
    {
      path: '/posts/add',
      name: 'create-post',
      component: CreatePostView,
    },
    {
      path: '/posts/:id',
      name: 'post-detail',
      component: DetailPostView
    },
    {
      path: '/posts/edit/:id',
      name: 'edit-post',
      component: EditPostView
    }
  ],
})

// --- Tempatkan Navigation Guard Anda di Sini ---
// Navigation guard for RBAC
router.beforeEach((to, _, next) => {
  const publicPaths = new Set(['/', '/login', '/register']);
  const protectedPaths = ['/profiles', '/profiles/add', '/posts', '/profiles/'];
  const auth = isAuthenticated(); // Mengambil status otentikasi

  // Redirect unauthenticated users trying to access protected routes
  if (!auth && protectedPaths.some(p => to.path.startsWith(p)) && !publicPaths.has(to.path)) {
    toast.error('Token expired, please log in again');
    return next('/login');
  }

  // Allow public routes
  if (publicPaths.has(to.path)) return next();

  // If not authenticated, block access (shouldn't reach here, but safety check)
  if (!auth) {
    return next('/login');
  }

  // RBAC rules
  if (to.path === '/profiles' && !isAdmin()) {
    toast.error('Forbidden');
    return next('/');
  }

  if (to.path === '/profiles/add' && !isAdmin()) {
    toast.error('Forbidden');
    return next('/');
  }

  // For profile detail and edit pages
  if ((to.name === 'detail-profile' || to.name === 'edit-profile') && to.params.id) {
    const canAccess = canAccessProfile(String(to.params.id));
    if (!canAccess) {
      toast.error('Forbidden');
      return next('/');
    }
  }

  // Default allow
  next();
});
// ---------------------------------------------

export default router