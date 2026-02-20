<template>
  <div class="min-h-screen flex flex-col bg-slate-50">
    <header class="border-b border-slate-200 bg-white sticky top-0 z-40">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex justify-between items-center h-14 sm:h-16 gap-4">
          <div class="flex items-center min-w-0 flex-1">
            <button
              type="button"
              class="md:hidden p-2 -ml-2 rounded-lg text-slate-600 hover:bg-slate-100 shrink-0"
              aria-label="Menu"
              @click="mobileMenuOpen = !mobileMenuOpen"
            >
              <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
            <router-link to="/admin" class="flex items-center gap-2 shrink-0 mr-4 lg:mr-6 hover:opacity-90 transition-opacity" @click="mobileMenuOpen = false">
              <img src="/logo.svg" alt="EduPlatform" class="h-8 sm:h-9 w-auto max-w-[200px]" />
              <span class="text-slate-600 font-semibold text-sm hidden sm:inline">Admin</span>
            </router-link>

            <!-- Desktop nav: main links + config dropdown -->
            <nav class="hidden md:flex items-center gap-2">
              <router-link
                to="/admin"
                class="shrink-0 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap"
                :class="$route.path === '/admin' ? 'bg-slate-100 text-slate-900' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'"
              >
                {{ $t('admin.dashboard') }}
              </router-link>
              <router-link
                to="/admin/users"
                class="shrink-0 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap"
                :class="$route.path.startsWith('/admin/users') ? 'bg-slate-100 text-slate-900' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'"
              >
                {{ $t('admin.users.title') }}
              </router-link>
              <router-link
                to="/admin/instructors"
                class="shrink-0 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap"
                :class="$route.path.startsWith('/admin/instructors') ? 'bg-slate-100 text-slate-900' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'"
              >
                {{ $t('admin.instructors') }}
              </router-link>
              <router-link
                to="/admin/courses"
                class="shrink-0 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap"
                :class="$route.path.startsWith('/admin/courses') ? 'bg-slate-100 text-slate-900' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'"
              >
                {{ $t('admin.courses') }}
              </router-link>

              <!-- Config dropdown -->
              <div class="relative shrink-0 ml-1" ref="configDropdownRef">
                <button
                  type="button"
                  class="px-4 py-2.5 rounded-lg text-sm font-medium flex items-center gap-1.5 transition-colors whitespace-nowrap"
                  :class="configOpen || isConfigActive ? 'bg-slate-100 text-slate-900' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'"
                  @click="configOpen = !configOpen"
                  aria-haspopup="true"
                  :aria-expanded="configOpen"
                >
                  {{ $t('admin.config') }}
                  <svg class="w-4 h-4 transition-transform" :class="{ 'rotate-180': configOpen }" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
                  </svg>
                </button>
                <div
                  v-show="configOpen"
                  class="absolute left-0 top-full mt-1 py-1 w-48 bg-white border border-slate-200 rounded-lg shadow-lg z-50"
                  @click.stop
                >
                  <router-link
                    to="/admin/categories"
                    class="block px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
                    :class="{ 'bg-slate-50 font-medium': $route.path.startsWith('/admin/categories') }"
                    @click="configOpen = false"
                  >
                    {{ $t('admin.categories') }}
                  </router-link>
                  <router-link
                    to="/admin/coupons"
                    class="block px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
                    :class="{ 'bg-slate-50 font-medium': $route.path.startsWith('/admin/coupons') }"
                    @click="configOpen = false"
                  >
                    {{ $t('admin.coupons') }}
                  </router-link>
                  <router-link
                    to="/admin/banners"
                    class="block px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
                    :class="{ 'bg-slate-50 font-medium': $route.path.startsWith('/admin/banners') }"
                    @click="configOpen = false"
                  >
                    {{ $t('admin.banners') }}
                  </router-link>
                  <router-link
                    to="/admin/cms"
                    class="block px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
                    :class="{ 'bg-slate-50 font-medium': $route.path.startsWith('/admin/cms') }"
                    @click="configOpen = false"
                  >
                    {{ $t('admin.cms') }}
                  </router-link>
                </div>
              </div>
            </nav>
          </div>

          <div class="flex items-center gap-1 sm:gap-2 shrink-0">
            <router-link to="/" class="hidden sm:inline text-slate-600 hover:text-slate-900 text-sm px-2 py-1">
              {{ $t('admin.viewSite') }}
            </router-link>
            <LanguageSwitcher />
            <NotificationBell />
            <UserMenuDropdown />
          </div>
        </div>
      </div>

      <!-- Mobile nav -->
      <Transition
        enter-active-class="transition ease-out duration-200"
        enter-from-class="opacity-0 -translate-y-2"
        enter-to-class="opacity-100 translate-y-0"
        leave-active-class="transition ease-in duration-150"
        leave-from-class="opacity-100 translate-y-0"
        leave-to-class="opacity-0 -translate-y-2"
      >
        <nav
          v-if="mobileMenuOpen"
          class="md:hidden border-t border-slate-200 bg-white py-3 px-4 max-h-[70vh] overflow-y-auto"
        >
          <div class="space-y-0.5">
            <router-link to="/admin" class="block px-4 py-2.5 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50" :class="{ 'bg-slate-100 text-slate-900': $route.path === '/admin' }" @click="mobileMenuOpen = false">{{ $t('admin.dashboard') }}</router-link>
            <router-link to="/admin/users" class="block px-4 py-2.5 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50" :class="{ 'bg-slate-100 text-slate-900': $route.path.startsWith('/admin/users') }" @click="mobileMenuOpen = false">{{ $t('admin.users.title') }}</router-link>
            <router-link to="/admin/instructors" class="block px-4 py-2.5 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50" :class="{ 'bg-slate-100 text-slate-900': $route.path.startsWith('/admin/instructors') }" @click="mobileMenuOpen = false">{{ $t('admin.instructors') }}</router-link>
            <router-link to="/admin/courses" class="block px-4 py-2.5 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50" :class="{ 'bg-slate-100 text-slate-900': $route.path.startsWith('/admin/courses') }" @click="mobileMenuOpen = false">{{ $t('admin.courses') }}</router-link>
            <router-link to="/admin/categories" class="block px-4 py-2.5 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50" :class="{ 'bg-slate-100 text-slate-900': $route.path.startsWith('/admin/categories') }" @click="mobileMenuOpen = false">{{ $t('admin.categories') }}</router-link>
            <router-link to="/admin/coupons" class="block px-4 py-2.5 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50" :class="{ 'bg-slate-100 text-slate-900': $route.path.startsWith('/admin/coupons') }" @click="mobileMenuOpen = false">{{ $t('admin.coupons') }}</router-link>
            <router-link to="/admin/banners" class="block px-4 py-2.5 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50" :class="{ 'bg-slate-100 text-slate-900': $route.path.startsWith('/admin/banners') }" @click="mobileMenuOpen = false">{{ $t('admin.banners') }}</router-link>
            <router-link to="/admin/cms" class="block px-4 py-2.5 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50" :class="{ 'bg-slate-100 text-slate-900': $route.path.startsWith('/admin/cms') }" @click="mobileMenuOpen = false">{{ $t('admin.cms') }}</router-link>
          </div>
          <div class="mt-3 pt-3 border-t border-slate-200">
            <router-link to="/" class="block px-4 py-2.5 rounded-lg text-sm text-slate-600 hover:bg-slate-50" @click="mobileMenuOpen = false">{{ $t('admin.viewSite') }}</router-link>
          </div>
        </nav>
      </Transition>
    </header>
    <main class="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
      <router-view />
    </main>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from "vue";
import { useRoute } from "vue-router";
import UserMenuDropdown from "@/components/UserMenuDropdown.vue";
import NotificationBell from "@/components/notifications/NotificationBell.vue";
import LanguageSwitcher from "@/components/LanguageSwitcher.vue";

const route = useRoute();
const mobileMenuOpen = ref(false);
const configOpen = ref(false);
const configDropdownRef = ref<HTMLElement | null>(null);

const isConfigActive = computed(() => {
  const p = route.path;
  return p.startsWith("/admin/categories") || p.startsWith("/admin/coupons") || p.startsWith("/admin/banners") || p.startsWith("/admin/cms");
});

function closeConfigOnClickOutside(e: MouseEvent) {
  if (configDropdownRef.value && !configDropdownRef.value.contains(e.target as Node)) {
    configOpen.value = false;
  }
}

onMounted(() => {
  document.addEventListener("click", closeConfigOnClickOutside);
});

onUnmounted(() => {
  document.removeEventListener("click", closeConfigOnClickOutside);
});
</script>
