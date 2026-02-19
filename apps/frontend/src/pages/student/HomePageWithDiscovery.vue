<template>
  <div class="min-h-screen flex flex-col">
    <header class="border-b border-slate-200 bg-white sticky top-0 z-40">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex items-center gap-3 sm:gap-6 h-14 sm:h-16">
          <router-link
            to="/"
            class="font-display font-bold text-lg sm:text-xl text-primary-600 hover:text-primary-700 shrink-0"
          >
            EduPlatform
          </router-link>
          <div class="flex-1 min-w-0 max-w-xl hidden sm:block">
            <SearchBar v-model="searchQuery" />
          </div>
          <nav class="flex items-center gap-2 sm:gap-4 shrink-0 ml-auto">
            <router-link
              to="/courses"
              class="flex items-center gap-1.5 text-slate-600 hover:text-primary-600 font-medium text-sm"
              :title="$t('discovery.browseCourses')"
            >
              <svg class="w-5 h-5 sm:hidden" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <span class="hidden sm:inline">{{ $t('discovery.browseCourses') }}</span>
            </router-link>
            <LanguageSwitcher />
            <UserMenuDropdown v-if="authStore.isAuthenticated" />
            <template v-else>
              <router-link to="/auth/login" class="hidden sm:inline text-slate-600 hover:text-primary-600 font-medium text-sm">
                {{ $t('nav.logIn') }}
              </router-link>
              <router-link
                to="/auth/register"
                class="bg-primary-600 text-white px-3 sm:px-4 py-2 rounded-lg font-medium hover:bg-primary-700 text-sm"
              >
                {{ $t('nav.signUp') }}
              </router-link>
            </template>
          </nav>
        </div>
      </div>
    </header>
    <main class="flex-1">
      <!-- Banners carousel -->
      <section v-if="banners.length > 0" class="w-full bg-slate-100 overflow-hidden">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div class="relative rounded-xl overflow-hidden my-6 sm:my-8">
            <div
              class="flex transition-transform duration-500 ease-out"
              :style="{ transform: `translateX(-${currentBannerIndex * 100}%)` }"
            >
              <div
                v-for="b in banners"
                :key="b.id"
                class="w-full flex-shrink-0 min-w-0"
              >
                <a
                  v-if="b.linkUrl"
                  :href="b.linkUrl"
                  :target="b.linkUrl.startsWith('http') ? '_blank' : undefined"
                  :rel="b.linkUrl.startsWith('http') ? 'noopener noreferrer' : undefined"
                  class="block"
                  @click="handleBannerClick(b, $event)"
                >
                  <div class="aspect-[21/9] sm:aspect-[3/1] bg-slate-200 relative overflow-hidden rounded-xl">
                    <img
                      v-if="b.imageUrl"
                      :src="b.imageUrl"
                      :alt="b.title"
                      class="absolute inset-0 w-full h-full object-cover"
                    />
                    <div
                      v-else
                      class="absolute inset-0 flex items-center justify-center bg-gradient-to-r from-primary-500 to-primary-700"
                    >
                      <div class="text-center text-white px-6">
                        <h2 class="font-display text-2xl sm:text-4xl font-bold">{{ b.title }}</h2>
                        <p v-if="b.subtitle" class="mt-2 text-lg opacity-90">{{ b.subtitle }}</p>
                        <span
                          v-if="b.linkUrl && b.linkText"
                          class="inline-block mt-4 px-4 py-2 bg-white/20 rounded-lg font-medium hover:bg-white/30 transition-colors"
                        >
                          {{ b.linkText }}
                        </span>
                      </div>
                    </div>
                    <div
                      v-if="b.imageUrl"
                      class="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent flex flex-col justify-end p-6 sm:p-8"
                    >
                      <h2 class="font-display text-xl sm:text-3xl font-bold text-white drop-shadow-lg">{{ b.title }}</h2>
                      <p v-if="b.subtitle" class="mt-1 text-white/95 text-sm sm:text-base">{{ b.subtitle }}</p>
                      <span
                        v-if="b.linkUrl && b.linkText"
                        class="inline-flex items-center gap-1 mt-3 text-white font-medium hover:underline"
                      >
                        {{ b.linkText }}
                        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 8l4 4m0 0l-4 4m4-4H3" />
                        </svg>
                      </span>
                    </div>
                  </div>
                </a>
                <div v-else class="block cursor-default">
                  <div class="aspect-[21/9] sm:aspect-[3/1] bg-slate-200 relative overflow-hidden rounded-xl">
                    <img
                      v-if="b.imageUrl"
                      :src="b.imageUrl"
                      :alt="b.title"
                      class="absolute inset-0 w-full h-full object-cover"
                    />
                    <div
                      v-else
                      class="absolute inset-0 flex items-center justify-center bg-gradient-to-r from-primary-500 to-primary-700"
                    >
                      <div class="text-center text-white px-6">
                        <h2 class="font-display text-2xl sm:text-4xl font-bold">{{ b.title }}</h2>
                        <p v-if="b.subtitle" class="mt-2 text-lg opacity-90">{{ b.subtitle }}</p>
                      </div>
                    </div>
                    <div
                      v-if="b.imageUrl"
                      class="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent flex flex-col justify-end p-6 sm:p-8"
                    >
                      <h2 class="font-display text-xl sm:text-3xl font-bold text-white drop-shadow-lg">{{ b.title }}</h2>
                      <p v-if="b.subtitle" class="mt-1 text-white/95 text-sm sm:text-base">{{ b.subtitle }}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <!-- Navigation dots -->
            <div v-if="banners.length > 1" class="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
              <button
                v-for="(_, i) in banners"
                :key="i"
                type="button"
                :class="[
                  'w-2.5 h-2.5 rounded-full transition-colors',
                  i === currentBannerIndex ? 'bg-white' : 'bg-white/50 hover:bg-white/75'
                ]"
                :aria-label="`Go to slide ${i + 1}`"
                @click="currentBannerIndex = i"
              />
            </div>
            <!-- Arrows -->
            <button
              v-if="banners.length > 1"
              type="button"
              class="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/30 hover:bg-black/50 text-white flex items-center justify-center transition-colors"
              aria-label="Previous banner"
              @click="currentBannerIndex = (currentBannerIndex - 1 + banners.length) % banners.length"
            >
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <button
              v-if="banners.length > 1"
              type="button"
              class="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/30 hover:bg-black/50 text-white flex items-center justify-center transition-colors"
              aria-label="Next banner"
              @click="currentBannerIndex = (currentBannerIndex + 1) % banners.length"
            >
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 8l4 4m0 0l-4 4m4-4H3" />
              </svg>
            </button>
          </div>
        </div>
      </section>

      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div class="text-center mb-8 sm:mb-12">
          <h1 class="font-display text-2xl sm:text-4xl font-bold text-slate-900 mb-3 sm:mb-4">
            {{ $t('home.title') }}
          </h1>
          <p class="text-slate-600 mb-6 sm:mb-8 max-w-lg mx-auto text-sm sm:text-base px-2 sm:px-0">
            {{ $t('home.subtitle') }}
          </p>
          <router-link
            to="/courses"
            class="inline-block bg-primary-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-primary-700"
          >
            {{ $t('discovery.browseCourses') }}
          </router-link>
        </div>

        <section v-if="recommended.length > 0" class="mb-12">
          <h2 class="font-display text-xl font-bold text-slate-900 mb-4 flex items-center gap-2">
            <svg class="w-6 h-6 text-primary-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
            </svg>
            {{ $t('discovery.recommendedForYou') }}
          </h2>
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <CourseCard v-for="c in recommended" :key="c.id" :course="c" />
          </div>
        </section>

        <section v-if="trending.length > 0">
          <h2 class="font-display text-xl font-bold text-slate-900 mb-4 flex items-center gap-2">
            <svg class="w-6 h-6 text-amber-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 18.657A8 8 0 016.343 7.343S7 9 9 10c0-2 .5-5 2.986-7C14 5 16.09 5.777 17.656 7.343A7.975 7.975 0 0120 13a7.975 7.975 0 01-2.343 5.657z" />
            </svg>
            {{ $t('discovery.trending') }}
          </h2>
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <CourseCard v-for="c in trending" :key="c.id" :course="c" />
          </div>
        </section>
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from "vue";
import { useRouter } from "vue-router";
import { useAuthStore } from "@/stores/auth";
import SearchBar from "@/components/discovery/SearchBar.vue";
import CourseCard from "@/components/discovery/CourseCard.vue";
import UserMenuDropdown from "@/components/UserMenuDropdown.vue";
import LanguageSwitcher from "@/components/LanguageSwitcher.vue";
import { discoveryService } from "@/services/discovery.service";
import type { DiscoverCourseCard, PublicBanner } from "@/types/discovery";

const router = useRouter();
const authStore = useAuthStore();
const searchQuery = ref("");
const recommended = ref<DiscoverCourseCard[]>([]);
const trending = ref<DiscoverCourseCard[]>([]);
const banners = ref<PublicBanner[]>([]);
const currentBannerIndex = ref(0);

function handleBannerClick(b: PublicBanner, e: MouseEvent) {
  if (!b.linkUrl) return;
  if (b.linkUrl.startsWith("/") && !b.linkUrl.startsWith("//")) {
    e.preventDefault();
    router.push(b.linkUrl);
  }
}

let bannerInterval: ReturnType<typeof setInterval> | null = null;

onMounted(async () => {
  try {
    const [rec, tr, ban] = await Promise.all([
      discoveryService.getRecommended(4),
      discoveryService.getTrending(4),
      discoveryService.getBanners(),
    ]);
    recommended.value = rec;
    trending.value = tr;
    banners.value = ban;
    if (ban.length > 1) {
      bannerInterval = setInterval(() => {
        currentBannerIndex.value = (currentBannerIndex.value + 1) % ban.length;
      }, 5000);
    }
  } catch {
    recommended.value = [];
    trending.value = [];
    banners.value = [];
  }
});

onUnmounted(() => {
  if (bannerInterval) clearInterval(bannerInterval);
});
</script>
