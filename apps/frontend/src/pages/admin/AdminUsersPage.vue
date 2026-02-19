<template>
  <div class="space-y-6">
    <header class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <div class="flex items-center gap-3">
        <span class="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary-100 text-primary-600">
          <svg class="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
          </svg>
        </span>
        <div>
          <h1 class="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            {{ $t('admin.users.title') }}
          </h1>
          <p v-if="meta?.total !== undefined" class="mt-0.5 text-sm text-slate-500">
            {{ $t('admin.users.totalCount', { count: meta.total }) }}
          </p>
        </div>
      </div>
    </header>

    <div class="overflow-hidden rounded-xl border-2 border-slate-200 bg-white shadow-sm">
      <!-- Filters -->
      <div class="flex flex-wrap items-center gap-3 border-b border-slate-200 bg-gradient-to-r from-slate-50 to-white p-4">
        <div class="relative flex-1 min-w-[200px]">
          <span class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </span>
          <input
            v-model="search"
            type="search"
            :placeholder="$t('admin.users.searchPlaceholder')"
            class="w-full pl-10 pr-4 py-2.5 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            @keyup.enter="fetchUsers"
          />
        </div>
        <div class="flex items-center gap-2">
          <span class="text-slate-400">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
            </svg>
          </span>
          <select
            v-model="roleFilter"
            class="px-4 py-2.5 border border-slate-300 rounded-lg text-sm bg-white focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
          >
            <option value="">{{ $t('admin.users.allRoles') }}</option>
            <option value="student">Student</option>
            <option value="instructor">Instructor</option>
            <option value="admin">Admin</option>
          </select>
        </div>
        <div class="flex items-center gap-2">
          <span class="text-slate-400">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </span>
          <select
            v-model="statusFilter"
            class="px-4 py-2.5 border border-slate-300 rounded-lg text-sm bg-white focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
          >
            <option value="">{{ $t('admin.users.allStatuses') }}</option>
            <option value="active">Active</option>
            <option value="suspended">Suspended</option>
          </select>
        </div>
        <button
          @click="fetchUsers"
          class="inline-flex items-center gap-2 px-4 py-2.5 bg-primary-600 text-white rounded-lg text-sm font-medium hover:bg-primary-700 transition-colors"
        >
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          {{ $t('common.search') }}
        </button>
      </div>

      <div v-if="loading" class="p-8">
        <div class="space-y-4">
          <div v-for="i in 5" :key="i" class="flex items-center gap-4">
            <div class="h-10 w-10 rounded-full bg-slate-200 animate-pulse" />
            <div class="flex-1 space-y-2">
              <div class="h-4 w-48 rounded bg-slate-200 animate-pulse" />
              <div class="h-3 w-32 rounded bg-slate-100 animate-pulse" />
            </div>
          </div>
        </div>
      </div>

      <div v-else-if="error" class="mx-4 my-6 rounded-xl border border-red-200 bg-red-50/80 p-6">
        <div class="flex gap-3">
          <span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-red-100 text-red-600">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </span>
          <p class="text-red-700">{{ error }}</p>
        </div>
      </div>

      <div v-else class="overflow-x-auto">
        <table class="min-w-full">
          <thead>
            <tr class="border-b border-slate-200 bg-slate-50/50">
              <th class="px-6 py-4 text-left">
                <span class="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-600">
                  <svg class="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                  {{ $t('admin.users.email') }}
                </span>
              </th>
              <th class="px-6 py-4 text-left">
                <span class="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-600">
                  <svg class="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                  {{ $t('admin.users.name') }}
                </span>
              </th>
              <th class="px-6 py-4 text-left">
                <span class="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-600">
                  <svg class="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
                  </svg>
                  {{ $t('admin.users.role') }}
                </span>
              </th>
              <th class="px-6 py-4 text-left">
                <span class="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-600">
                  <svg class="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  {{ $t('admin.users.status') }}
                </span>
              </th>
              <th class="px-6 py-4 text-left">
                <span class="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-600">
                  <svg class="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  {{ $t('admin.users.actions') }}
                </span>
              </th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            <tr
              v-for="(u, i) in users"
              :key="u.id"
              class="transition-colors hover:bg-slate-50/80"
              :class="{ 'bg-slate-50/30': i % 2 === 1 }"
            >
              <td class="px-6 py-4">
                <div class="flex items-center gap-3">
                  <span
                    class="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-semibold"
                    :class="avatarClass(u.role)"
                  >
                    {{ (u.displayName || u.email || '?').charAt(0).toUpperCase() }}
                  </span>
                  <span class="text-sm font-medium text-slate-900">{{ u.email }}</span>
                </div>
              </td>
              <td class="px-6 py-4 text-sm text-slate-700">{{ u.displayName ?? '—' }}</td>
              <td class="px-6 py-4">
                <span
                  class="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium"
                  :class="roleBadgeClass(u.role)"
                >
                  <component :is="roleIcon(u.role)" class="w-3.5 h-3.5" />
                  {{ u.role }}
                </span>
              </td>
              <td class="px-6 py-4">
                <span
                  class="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium"
                  :class="u.status === 'suspended' ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'"
                >
                  <svg v-if="u.status === 'suspended'" class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
                  </svg>
                  <svg v-else class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  {{ u.status ?? 'active' }}
                </span>
              </td>
              <td class="px-6 py-4">
                <button
                  v-if="u.status === 'suspended'"
                  @click="unsuspend(u.id)"
                  class="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium text-emerald-700 bg-emerald-50 hover:bg-emerald-100 transition-colors"
                >
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  {{ $t('admin.users.unsuspend') }}
                </button>
                <button
                  v-else-if="u.id !== authStore.user?.id"
                  @click="confirmSuspend(u.id)"
                  class="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium text-amber-700 bg-amber-50 hover:bg-amber-100 transition-colors"
                >
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
                  </svg>
                  {{ $t('admin.users.suspend') }}
                </button>
                <span v-else class="inline-flex items-center gap-1.5 text-slate-400 text-sm">
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
                  </svg>
                  —
                </span>
              </td>
            </tr>
            <tr v-if="!users.length">
              <td colspan="5" class="px-6 py-16 text-center">
                <span class="inline-flex flex-col items-center gap-3 text-slate-500">
                  <span class="flex h-16 w-16 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                    <svg class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                  </span>
                  <span class="text-sm font-medium">{{ $t('admin.users.noUsers') }}</span>
                </span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div
        v-if="meta"
        class="flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 bg-slate-50/50 px-6 py-4"
      >
        <span class="flex items-center gap-2 text-sm text-slate-600">
          <svg class="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          {{ $t('admin.users.pageOf', { page: meta.page, total: meta.totalPages }) }}
        </span>
        <div class="flex items-center gap-2">
          <button
            :disabled="meta.page <= 1"
            @click="page = meta.page - 1; fetchUsers()"
            class="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
            </svg>
            {{ $t('common.back') }}
          </button>
          <button
            :disabled="meta.page >= meta.totalPages"
            @click="page = meta.page + 1; fetchUsers()"
            class="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {{ $t('nav.next') }}
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      </div>
    </div>

    <ConfirmDialog
      :open="confirmSuspendOpen"
      :title="$t('admin.users.confirmSuspendUser')"
      :message="$t('admin.users.confirmSuspendUserMessage')"
      :confirm-label="$t('admin.users.suspend')"
      variant="danger"
      @confirm="executeSuspend"
      @cancel="confirmSuspendOpen = false"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, watch } from "vue";
import { h, type FunctionalComponent } from "vue";
import { adminApi, type UserListItem } from "@/services/admin.service";
import { useAuthStore } from "@/stores/auth";
import ConfirmDialog from "@/components/ConfirmDialog.vue";

const authStore = useAuthStore();
const users = ref<UserListItem[]>([]);
const meta = ref<{ page: number; totalPages: number; total?: number } | null>(null);
const loading = ref(true);
const error = ref("");
const search = ref("");
const roleFilter = ref("");
const statusFilter = ref("");
const page = ref(1);

function avatarClass(role: string) {
  switch (role) {
    case "admin": return "bg-violet-100 text-violet-700";
    case "instructor":
    case "instructor_pending": return "bg-amber-100 text-amber-700";
    default: return "bg-primary-100 text-primary-700";
  }
}

function roleBadgeClass(role: string) {
  switch (role) {
    case "admin": return "bg-violet-100 text-violet-800";
    case "instructor":
    case "instructor_pending": return "bg-amber-100 text-amber-800";
    default: return "bg-primary-100 text-primary-800";
  }
}

function roleIcon(role: string): FunctionalComponent {
  const paths: Record<string, string> = {
    admin: "M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z",
    instructor: "M12 14l9-5-9-5-9 5 9 5z M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z",
    instructor_pending: "M12 14l9-5-9-5-9 5 9 5z M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z",
    student: "M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253",
  };
  const path = paths[role] ?? paths.student;
  return () => h("svg", { fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-width": "2", class: "w-3.5 h-3.5" }, [
    h("path", { d: path }),
  ]);
}

async function fetchUsers() {
  loading.value = true;
  error.value = "";
  try {
    const res = await adminApi.getUsers({
      page: page.value,
      limit: 20,
      search: search.value || undefined,
      role: roleFilter.value || undefined,
      status: statusFilter.value || undefined,
    });
    users.value = (res as { data: UserListItem[] }).data;
    meta.value = (res as { meta: { page: number; totalPages: number; total?: number } }).meta;
  } catch (e) {
    error.value = e instanceof Error ? e.message : "Failed to load users";
  } finally {
    loading.value = false;
  }
}

const confirmSuspendOpen = ref(false);
const userIdToSuspend = ref<string | null>(null);

function confirmSuspend(userId: string) {
  userIdToSuspend.value = userId;
  confirmSuspendOpen.value = true;
}

async function executeSuspend() {
  const userId = userIdToSuspend.value;
  confirmSuspendOpen.value = false;
  userIdToSuspend.value = null;
  if (!userId) return;
  try {
    await adminApi.suspendUser(userId);
    await fetchUsers();
  } catch (e) {
    error.value = e instanceof Error ? e.message : "Failed to suspend";
  }
}

async function unsuspend(userId: string) {
  try {
    await adminApi.unsuspendUser(userId);
    await fetchUsers();
  } catch (e) {
    error.value = e instanceof Error ? e.message : "Failed to unsuspend";
  }
}

onMounted(fetchUsers);
watch(page, fetchUsers);
watch([roleFilter, statusFilter], () => {
  page.value = 1;
  fetchUsers();
});
</script>
