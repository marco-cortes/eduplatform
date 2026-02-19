<template>
  <div class="space-y-8">
    <!-- Loading skeleton -->
    <div v-if="loading" class="space-y-6 animate-pulse">
      <div class="h-4 w-48 bg-slate-200 rounded" />
      <div class="flex flex-col sm:flex-row gap-4">
        <div class="h-9 flex-1 max-w-md bg-slate-200 rounded-lg" />
        <div class="h-9 w-24 bg-slate-200 rounded-lg" />
        <div class="h-9 w-24 bg-slate-200 rounded-lg" />
      </div>
      <div class="flex gap-6 border-b border-slate-200">
        <div class="h-10 w-32 bg-slate-100 rounded-t" />
        <div class="h-10 w-28 bg-slate-100 rounded-t" />
      </div>
      <div class="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
        <div class="h-10 bg-slate-100 rounded w-full" />
        <div class="h-24 bg-slate-100 rounded w-full" />
        <div class="h-10 bg-slate-100 rounded w-1/3" />
      </div>
    </div>

    <template v-else-if="course">
      <nav class="flex items-center gap-2 text-sm text-slate-600 mb-2">
        <router-link
          to="/instructor"
          class="hover:text-slate-900 font-medium transition-colors"
        >
          {{ $t('course.myCourses') }}
        </router-link>
        <svg class="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
        </svg>
        <span class="text-slate-900 truncate max-w-[200px] sm:max-w-none">{{ course.title }}</span>
      </nav>
      <div class="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div class="min-w-0 flex-1">
          <h1 class="font-display text-2xl sm:text-3xl font-bold text-slate-900 truncate">
            {{ course.title }}
          </h1>
          <div class="flex items-center gap-2 mt-2 flex-wrap">
            <span
              class="px-2.5 py-1 rounded-lg text-sm font-medium"
              :class="statusBadgeClass(course.status)"
            >
              {{ $t(`course.status${statusKey(course.status)}`) }}
            </span>
            <span
              v-if="course.hasUnapprovedEdits"
              class="px-2.5 py-1 rounded-lg text-xs font-medium bg-amber-100 text-amber-800 border border-amber-200"
              :title="$t('course.editedLabelHint') || 'Hay cambios sin enviar a revisión'"
            >
              {{ $t('course.editedLabel') || 'Editado' }}
            </span>
          </div>
        </div>
        <div class="flex items-center gap-2 shrink-0 flex-wrap">
          <button
            v-if="canSubmit"
            type="button"
            class="px-4 py-2.5 bg-amber-600 text-white rounded-xl font-medium hover:bg-amber-700 disabled:opacity-50 transition-colors"
            :disabled="actionLoading"
            @click="submitForReview"
          >
            {{ $t('course.submitForReview') }}
          </button>
          <button
            v-if="canPublish"
            type="button"
            class="px-4 py-2.5 bg-emerald-600 text-white rounded-xl font-medium hover:bg-emerald-700 disabled:opacity-50 transition-colors"
            :disabled="actionLoading"
            @click="publish"
          >
            {{ $t('course.publish') }}
          </button>
          <button
            v-if="canUnpublish"
            type="button"
            class="px-4 py-2.5 bg-slate-600 text-white rounded-xl font-medium hover:bg-slate-700 disabled:opacity-50 transition-colors"
            :disabled="actionLoading"
            @click="unpublish"
          >
            {{ $t('course.unpublish') }}
          </button>
        </div>
      </div>

      <!-- Tabs -->
      <div class="border-b border-slate-200 overflow-x-auto -mx-4 sm:mx-0 px-4 sm:px-0">
        <nav class="flex gap-1 min-w-max">
          <button
            type="button"
            class="px-4 py-3 border-b-2 font-medium text-sm rounded-t-lg transition-colors"
            :class="tab === 'info' ? 'border-primary-600 text-primary-600 bg-primary-50/50' : 'border-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-50/50'"
            @click="tab = 'info'"
          >
            {{ $t('course.courseInfo') }}
          </button>
          <button
            type="button"
            class="px-4 py-3 border-b-2 font-medium text-sm rounded-t-lg transition-colors"
            :class="tab === 'structure' ? 'border-primary-600 text-primary-600 bg-primary-50/50' : 'border-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-50/50'"
            @click="tab = 'structure'"
          >
            {{ $t('course.curriculum') }}
          </button>
          <button
            type="button"
            class="px-4 py-3 border-b-2 font-medium text-sm rounded-t-lg transition-colors"
            :class="tab === 'stats' ? 'border-primary-600 text-primary-600 bg-primary-50/50' : 'border-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-50/50'"
            @click="tab = 'stats'"
          >
            {{ $t('course.stats') || 'Estadísticas' }}
          </button>
          <button
            v-if="hasLastApproved"
            type="button"
            class="px-4 py-3 border-b-2 font-medium text-sm rounded-t-lg transition-colors"
            :class="tab === 'lastApproved' ? 'border-primary-600 text-primary-600 bg-primary-50/50' : 'border-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-50/50'"
            @click="tab = 'lastApproved'"
          >
            {{ $t('course.lastApprovedVersion') || 'Última versión aprobada' }}
          </button>
        </nav>
      </div>

      <!-- Tab: Stats -->
      <div v-show="tab === 'stats'" class="space-y-6">
        <div v-if="statsLoading" class="bg-white rounded-2xl border border-slate-200 p-8 animate-pulse">
          <div class="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div v-for="i in 8" :key="i" class="h-20 bg-slate-100 rounded-xl" />
          </div>
        </div>
        <div v-else-if="courseStats" class="space-y-6">
          <div class="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div class="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
              <p class="text-xs font-semibold uppercase tracking-wider text-slate-500">
                {{ $t('instructorAnalytics.totalEnrollments') }}
              </p>
              <p class="mt-1 text-2xl font-bold tabular-nums text-slate-900">
                {{ courseStats.totalEnrollments }}
              </p>
            </div>
            <div class="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
              <p class="text-xs font-semibold uppercase tracking-wider text-slate-500">
                {{ $t('instructorAnalytics.completions') }}
              </p>
              <p class="mt-1 text-2xl font-bold tabular-nums text-emerald-600">
                {{ courseStats.completions }}
              </p>
            </div>
            <div class="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
              <p class="text-xs font-semibold uppercase tracking-wider text-slate-500">
                {{ $t('instructorAnalytics.lessonsWatched') }}
              </p>
              <p class="mt-1 text-2xl font-bold tabular-nums text-slate-900">
                {{ courseStats.lessonsWatched }} <span class="text-base font-normal text-slate-500">/ {{ courseStats.totalLessons }}</span>
              </p>
            </div>
            <div class="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
              <p class="text-xs font-semibold uppercase tracking-wider text-slate-500">
                {{ $t('instructorAnalytics.avgProgress') }}
              </p>
              <p class="mt-1 text-2xl font-bold tabular-nums" :class="avgProgressClass(courseStats)">
                {{ avgProgress(courseStats) }}%
              </p>
            </div>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div class="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
              <p class="text-xs font-semibold uppercase tracking-wider text-slate-500">
                {{ $t('instructorAnalytics.grossRevenue') }}
              </p>
              <p class="mt-1 text-2xl font-bold tabular-nums text-slate-900">
                {{ formatCurrency(courseStats.grossRevenue) }}
              </p>
            </div>
            <div class="rounded-xl border-2 border-emerald-200 bg-emerald-50/50 p-5 shadow-sm">
              <p class="text-xs font-semibold uppercase tracking-wider text-emerald-700">
                {{ $t('instructorAnalytics.netEarnings') }}
              </p>
              <p class="mt-1 text-2xl font-bold tabular-nums text-emerald-900">
                {{ formatCurrency(courseStats.netEarnings) }}
              </p>
            </div>
          </div>
          <div class="bg-slate-50 border border-slate-200 rounded-xl p-4">
            <h3 class="font-semibold text-slate-900 mb-2">{{ $t('course.statsHint') || 'Seguimiento de alumnos' }}</h3>
            <p class="text-sm text-slate-600">
              {{ $t('course.statsDescription') || 'Inscripciones: total de alumnos matriculados. Completados: alumnos que finalizaron el curso. Avance: porcentaje medio de lecciones completadas.' }}
            </p>
          </div>

          <!-- Tabla de alumnos inscritos -->
          <div class="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
            <h3 class="px-6 py-4 font-semibold text-slate-900 border-b border-slate-200 flex items-center gap-2">
              <svg class="w-5 h-5 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
              </svg>
              {{ $t('course.enrolledStudents') || 'Alumnos inscritos' }}
            </h3>
            <div v-if="enrolledStudentsLoading" class="p-8 text-center text-slate-500">
              {{ $t('common.loading') }}
            </div>
            <div v-else-if="enrolledStudents.length === 0" class="p-8 text-center text-slate-500">
              {{ $t('course.noEnrolledStudents') || 'No hay alumnos inscritos' }}
            </div>
            <div v-else class="overflow-x-auto">
              <table class="min-w-full divide-y divide-slate-200">
                <thead class="bg-slate-50">
                  <tr>
                    <th class="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">{{ $t('course.student') || 'Alumno' }}</th>
                    <th class="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">{{ $t('course.enrolledAt') || 'Inscrito' }}</th>
                    <th class="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">{{ $t('course.progress') || 'Progreso' }}</th>
                    <th class="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">{{ $t('course.status') || 'Estado' }}</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100">
                  <tr v-for="s in enrolledStudents" :key="s.enrollmentId" class="hover:bg-slate-50/50">
                    <td class="px-6 py-4">
                      <p class="font-medium text-slate-900">{{ s.displayName || s.email || '—' }}</p>
                      <p v-if="s.displayName" class="text-sm text-slate-500">{{ s.email }}</p>
                    </td>
                    <td class="px-6 py-4 text-sm text-slate-600">
                      {{ formatEnrolledDate(s.enrolledAt) }}
                    </td>
                    <td class="px-6 py-4">
                      <div class="flex items-center gap-2">
                        <div class="w-24 h-2 bg-slate-200 rounded-full overflow-hidden">
                          <div
                            class="h-full rounded-full transition-all"
                            :class="s.percent >= 100 ? 'bg-emerald-500' : s.percent >= 50 ? 'bg-primary-500' : 'bg-amber-500'"
                            :style="{ width: `${Math.min(s.percent, 100)}%` }"
                          />
                        </div>
                        <span class="text-sm font-medium tabular-nums">{{ s.percent }}%</span>
                        <span class="text-xs text-slate-500">({{ s.completedCount }}/{{ s.totalLessons }})</span>
                      </div>
                    </td>
                    <td class="px-6 py-4">
                      <span
                        v-if="s.isCompleted"
                        class="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-emerald-100 text-emerald-800"
                      >
                        <svg class="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
                          <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd" />
                        </svg>
                        {{ $t('course.completed') || 'Completado' }}
                      </span>
                      <span
                        v-else
                        class="inline-flex px-2 py-1 rounded-full text-xs font-medium bg-slate-100 text-slate-700"
                      >
                        {{ $t('course.inProgress') || 'En curso' }}
                      </span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
        <div v-else class="bg-white rounded-xl border border-slate-200 p-12 text-center text-slate-500">
          {{ $t('instructorAnalytics.noData') }}
        </div>
      </div>

      <!-- Tab: Course Info -->
      <form
        v-show="tab === 'info'"
        @submit.prevent="saveInfo"
        class="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm space-y-6"
      >
        <div class="grid gap-6 sm:grid-cols-2">
          <div class="sm:col-span-2">
            <label class="block text-sm font-medium text-slate-700 mb-1">{{ $t('course.title') }} *</label>
            <input
              v-model="form.title"
              type="text"
              required
              maxlength="200"
              :readonly="!canEdit"
              class="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500"
              :class="{ 'bg-slate-50 cursor-default': !canEdit }"
            />
          </div>
          <div class="sm:col-span-2">
            <label class="block text-sm font-medium text-slate-700 mb-1">{{ $t('course.description') }} *</label>
            <textarea
              v-model="form.description"
              required
              rows="5"
              :readonly="!canEdit"
              class="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500"
              :class="{ 'bg-slate-50 cursor-default': !canEdit }"
            />
          </div>
          <div class="sm:col-span-2">
            <label class="block text-sm font-medium text-slate-700 mb-1">{{ $t('course.thumbnailUrl') }}</label>
            <div
              :class="[
                'border-2 border-dashed rounded-lg p-6 text-center transition-colors',
                canEdit ? 'cursor-pointer' : 'cursor-default bg-slate-50',
                thumbnailDragging ? 'border-primary-500 bg-primary-50' : 'border-slate-300',
                canEdit && !thumbnailDragging ? 'hover:border-slate-400 hover:bg-slate-50' : ''
              ]"
              @click="canEdit && thumbnailInputRef?.click()"
              @dragenter.prevent="canEdit && (thumbnailDragging = true)"
              @dragleave.prevent="thumbnailDragging = false"
              @dragover.prevent
              @drop.prevent="(e) => canEdit && handleThumbnailDrop(e)"
            >
              <input
                ref="thumbnailInputRef"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                class="hidden"
                @change="handleThumbnailSelect"
              />
              <img
                v-if="form.thumbnailUrl"
                :src="form.thumbnailUrl"
                alt="Thumbnail"
                class="mx-auto max-h-32 rounded-lg object-cover mb-2"
              />
              <template v-else>
                <svg xmlns="http://www.w3.org/2000/svg" class="h-12 w-12 mx-auto text-slate-400 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                <p class="text-slate-600 font-medium">{{ $t('course.uploadThumbnail') || 'Subir imagen' }}</p>
                <p class="text-slate-500 text-sm">{{ $t('course.thumbnailFormats') || 'JPG, PNG o WebP (máx. 2MB)' }}</p>
              </template>
              <p v-if="thumbnailUploadError" class="text-red-600 text-sm mt-2">{{ thumbnailUploadError }}</p>
              <p v-if="thumbnailUploading" class="text-primary-600 text-sm mt-2">{{ $t('common.loading') }}</p>
            </div>
          </div>
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1">{{ $t('course.price') }} *</label>
            <input
              v-model.number="form.price"
              type="number"
              min="0"
              step="0.01"
              required
              :readonly="!canEdit"
              class="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500"
              :class="{ 'bg-slate-50 cursor-default': !canEdit }"
            />
          </div>
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1">{{ $t('course.language') }}</label>
            <select
              v-model="form.language"
              :disabled="!canEdit"
              class="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 disabled:bg-slate-50 disabled:cursor-default"
            >
              <option value="es">Español</option>
              <option value="en">English</option>
            </select>
          </div>
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1">{{ $t('course.level') }}</label>
            <select
              v-model="form.level"
              :disabled="!canEdit"
              class="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 disabled:bg-slate-50 disabled:cursor-default"
            >
              <option value="beginner">{{ $t('course.levelBeginner') }}</option>
              <option value="intermediate">{{ $t('course.levelIntermediate') }}</option>
              <option value="advanced">{{ $t('course.levelAdvanced') }}</option>
            </select>
          </div>
          <div class="sm:col-span-2">
            <label class="block text-sm font-medium text-slate-700 mb-1">{{ $t('course.requirements') }}</label>
            <textarea
              v-model="form.requirements"
              rows="3"
              :readonly="!canEdit"
              class="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500"
              :class="{ 'bg-slate-50 cursor-default': !canEdit }"
            />
          </div>
          <div class="sm:col-span-2">
            <label class="block text-sm font-medium text-slate-700 mb-1">{{ $t('course.learningObjectives') }}</label>
            <textarea
              v-model="form.learningObjectives"
              rows="3"
              :readonly="!canEdit"
              class="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500"
              :class="{ 'bg-slate-50 cursor-default': !canEdit }"
            />
          </div>
          <div class="sm:col-span-2">
            <label class="block text-sm font-medium text-slate-700 mb-1">{{ $t('course.targetAudience') }}</label>
            <textarea
              v-model="form.targetAudience"
              rows="2"
              :readonly="!canEdit"
              class="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500"
              :class="{ 'bg-slate-50 cursor-default': !canEdit }"
            />
          </div>
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1">{{ $t('course.category') }}</label>
            <select
              v-model="form.categoryId"
              :disabled="!canEdit"
              class="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 disabled:bg-slate-50 disabled:cursor-default"
              @change="canEdit && (form.subcategoryId = null)"
            >
              <option value="">{{ $t('course.selectCategory') }}</option>
              <option v-for="cat in course.categories" :key="cat.id" :value="cat.id">{{ cat.name }}</option>
            </select>
          </div>
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1">{{ $t('course.subcategory') }}</label>
            <select
              v-model="form.subcategoryId"
              :disabled="!form.categoryId || !canEdit"
              class="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 disabled:bg-slate-50 disabled:cursor-default"
            >
              <option value="">{{ $t('course.selectSubcategory') }}</option>
              <option
                v-for="sub in subcategoriesForCategory"
                :key="sub.id"
                :value="sub.id"
              >
                {{ sub.name }}
              </option>
            </select>
          </div>
          <div class="sm:col-span-2">
            <label class="block text-sm font-medium text-slate-700 mb-1">{{ $t('course.tags') }}</label>
            <input
              v-model="tagsInput"
              type="text"
              :readonly="!canEdit"
              class="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500"
              :class="{ 'bg-slate-50 cursor-default': !canEdit }"
              :placeholder="$t('course.tagsPlaceholder')"
            />
          </div>
        </div>
        <p v-if="infoError" class="text-red-600 text-sm flex items-center gap-2">
          <svg class="w-4 h-4 shrink-0" fill="currentColor" viewBox="0 0 20 20">
            <path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clip-rule="evenodd" />
          </svg>
          {{ infoError }}
        </p>
        <button
          type="submit"
          :disabled="infoSaving || !canEdit"
          class="bg-primary-600 text-white px-6 py-2.5 rounded-xl font-semibold hover:bg-primary-700 disabled:opacity-50 transition-colors inline-flex items-center gap-2"
        >
          <svg v-if="infoSaving" class="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
          {{ infoSaving ? $t('common.loading') : $t('common.save') }}
        </button>
      </form>

      <!-- Tab: Last Approved Version (read-only) -->
      <div v-show="tab === 'lastApproved' && hasLastApproved" class="space-y-4">
        <div class="bg-slate-50 border border-slate-200 rounded-xl p-4 text-slate-700 text-sm">
          {{ $t('course.lastApprovedVersionHint') || 'Esta es la versión que actualmente ven los estudiantes cuando el curso está publicado.' }}
        </div>
        <div class="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
          <div class="p-4 border-b border-slate-200 bg-slate-50/80">
            <h3 class="font-semibold text-slate-900">{{ course?.lastApprovedVersion?.title }}</h3>
            <p class="text-slate-600 text-sm mt-1">{{ course?.lastApprovedVersion?.description?.slice(0, 200) }}{{ (course?.lastApprovedVersion?.description?.length ?? 0) > 200 ? '...' : '' }}</p>
            <p class="text-slate-400 text-xs mt-2">{{ $t('course.approvedAt') || 'Aprobada' }}: {{ course?.lastApprovedVersion?.approvedAt ? new Date(course.lastApprovedVersion.approvedAt).toLocaleString() : '' }}</p>
          </div>
          <div
            v-for="item in (course?.lastApprovedVersion?.structure ?? [])"
            :key="item.section.id"
            class="border-b border-slate-100 last:border-b-0"
          >
            <div class="px-4 py-2.5 bg-slate-50/60">
              <h3 class="font-semibold text-slate-900">{{ item.section.title }}</h3>
            </div>
            <ul class="divide-y divide-slate-100">
              <li
                v-for="lesson in item.lessons"
                :key="lesson.id"
                class="flex items-center gap-3 px-4 py-3 hover:bg-slate-50/50 transition-colors"
              >
                <span v-if="lesson.isPreviewFree" class="shrink-0 text-xs bg-green-100 text-green-800 px-2 py-0.5 rounded-full font-medium">Preview</span>
                <span class="flex-1 min-w-0 text-slate-700">{{ lesson.title }}</span>
                <span v-if="lesson.description" class="hidden sm:block text-slate-400 text-sm truncate max-w-[200px]">· {{ lesson.description?.slice(0, 40) }}{{ (lesson.description?.length ?? 0) > 40 ? '...' : '' }}</span>
                <button
                  v-if="lesson.videoUrl"
                  type="button"
                  class="shrink-0 inline-flex items-center gap-1.5 px-2 py-1 rounded-lg text-xs font-medium text-primary-600 hover:text-primary-700 hover:bg-primary-50 transition-colors"
                  :title="$t('course.previewVideo') || 'Previsualizar video'"
                  @click="openVideoPreview(lesson)"
                >
                  <svg class="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" />
                  </svg>
                  {{ $t('course.previewVideo') || 'Ver video' }}
                </button>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <!-- Tab: Curriculum -->
      <div v-show="tab === 'structure'" class="space-y-4">
        <div v-if="!canEdit" class="bg-amber-50 border border-amber-200 rounded-xl p-4 text-amber-800 text-sm">
          {{ $t('course.cannotEditStructure') }}
        </div>

        <div class="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
          <div
            v-for="item in course.structure"
            :key="item.section.id"
            class="border-b border-slate-100 last:border-b-0"
          >
            <!-- Section header -->
            <div class="flex items-center justify-between gap-3 px-4 py-3 bg-slate-50/80 group">
              <h3 class="font-semibold text-slate-900">{{ item.section.title }}</h3>
              <div v-if="canEdit" class="flex items-center gap-1.5 opacity-80 group-hover:opacity-100 transition-opacity">
                <button
                  type="button"
                  class="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-sm font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-200/80 transition-colors"
                  :title="$t('common.edit') || 'Editar'"
                  @click="openEditSectionDialog(item.section)"
                >
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                  </svg>
                  {{ $t('common.edit') || 'Editar' }}
                </button>
                <button
                  type="button"
                  class="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-sm font-medium text-red-600 hover:text-red-700 hover:bg-red-50 transition-colors"
                  :title="$t('course.deleteSection') || 'Eliminar sección'"
                  @click="deleteSectionConfirm(item.section)"
                >
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                  {{ $t('course.deleteSection') || 'Eliminar' }}
                </button>
              </div>
            </div>
            <!-- Lessons list -->
            <ul class="divide-y divide-slate-100">
              <li
                v-for="lesson in item.lessons"
                :key="lesson.id"
                class="flex items-center gap-3 px-4 py-3 hover:bg-slate-50/50 transition-colors"
              >
                <span v-if="lesson.isPreviewFree" class="shrink-0 text-xs bg-green-100 text-green-800 px-2 py-0.5 rounded-full font-medium">Preview</span>
                <span class="flex-1 min-w-0 text-slate-700">{{ lesson.title }}</span>
                <span v-if="lesson.description" class="hidden sm:block text-slate-400 text-sm truncate max-w-[200px]">· {{ lesson.description.length > 40 ? lesson.description.slice(0, 40) + '...' : lesson.description }}</span>
                <div class="shrink-0 flex items-center gap-1.5">
                  <button
                    v-if="canEdit"
                    type="button"
                    class="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg text-xs font-medium text-slate-500 hover:text-slate-700 hover:bg-slate-200/80 transition-colors"
                    :title="$t('common.edit') || 'Editar'"
                    @click="openEditLessonDialog(lesson, item.section)"
                  >
                    <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                    </svg>
                    {{ $t('common.edit') || 'Editar' }}
                  </button>
                  <button
                    v-if="lesson.videoUrl"
                    type="button"
                    class="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg text-xs font-medium text-primary-600 hover:text-primary-700 hover:bg-primary-50 transition-colors"
                    :title="$t('course.previewVideo') || 'Previsualizar video'"
                    @click="openVideoPreview(lesson)"
                  >
                    <svg class="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" />
                    </svg>
                    {{ $t('course.previewVideo') || 'Ver video' }}
                  </button>
                  <button
                    v-if="canEdit"
                    type="button"
                    class="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg text-xs font-medium text-red-600 hover:text-red-700 hover:bg-red-50 transition-colors"
                    :title="$t('course.deleteLesson') || 'Eliminar lección'"
                    @click="deleteLessonConfirm(lesson, item.section)"
                  >
                    <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                    {{ $t('course.deleteLesson') || 'Eliminar' }}
                  </button>
                </div>
              </li>
            </ul>
            <!-- Quizzes list -->
            <template v-if="item.quizzes && item.quizzes.length > 0">
              <div class="px-4 py-2 bg-amber-50/50 border-t border-slate-100">
                <span class="text-xs font-medium text-amber-800 uppercase tracking-wider">{{ $t('course.quizzes') || 'Quizzes' }}</span>
              </div>
              <ul class="divide-y divide-slate-100">
                <li
                  v-for="quiz in item.quizzes"
                  :key="quiz.id"
                  class="flex items-center gap-3 px-4 py-3 hover:bg-slate-50/50 transition-colors"
                >
                  <span class="shrink-0 p-1.5 rounded-lg bg-amber-100 text-amber-700">
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                    </svg>
                  </span>
                  <span class="flex-1 min-w-0 text-slate-700">{{ quiz.title }}</span>
                  <span class="text-xs text-slate-500">{{ (quiz.questions?.length ?? 0) }} {{ $t('course.quizQuestions') || 'preguntas' }}</span>
                  <span class="text-xs text-slate-500">{{ $t('course.passingScore') || 'Aprobar' }}: {{ quiz.passingScore }}%</span>
                  <div v-if="canEdit" class="shrink-0 flex items-center gap-1.5">
                    <button
                      type="button"
                      class="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg text-xs font-medium text-slate-600 hover:text-slate-800 hover:bg-slate-200/80 transition-colors"
                      :title="$t('course.editQuiz') || 'Editar quiz'"
                      @click="openEditQuizDialog(quiz, item.section)"
                    >
                      <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                      </svg>
                      {{ $t('common.edit') || 'Editar' }}
                    </button>
                    <button
                      type="button"
                      class="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg text-xs font-medium text-red-600 hover:text-red-700 hover:bg-red-50 transition-colors"
                      :title="$t('course.deleteQuiz') || 'Eliminar quiz'"
                      @click="deleteQuizConfirm(quiz, item.section)"
                    >
                      <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                      {{ $t('common.remove') || 'Eliminar' }}
                    </button>
                  </div>
                </li>
              </ul>
            </template>
            <!-- Add lesson / Add quiz -->
            <div v-if="canEdit" class="px-4 py-3 border-t border-slate-100 bg-slate-50/30 flex flex-wrap gap-2">
              <button
                type="button"
                class="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium text-primary-600 hover:text-primary-700 hover:bg-primary-50 border border-primary-200/60 hover:border-primary-300 transition-colors"
                @click="openAddLessonDialog(item.section)"
              >
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                </svg>
                {{ $t('course.addLesson') || 'Agregar lección' }}
              </button>
              <button
                type="button"
                class="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium text-amber-700 hover:text-amber-800 hover:bg-amber-50 border border-amber-200/60 hover:border-amber-300 transition-colors"
                @click="openAddQuizDialog(item.section)"
              >
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                </svg>
                {{ $t('course.addQuiz') || 'Agregar quiz' }}
              </button>
            </div>
          </div>
          <!-- Add section -->
          <div v-if="canEdit" class="p-4 bg-slate-50/50">
            <button
              type="button"
              class="inline-flex items-center gap-2 w-full justify-center px-4 py-3 rounded-xl text-sm font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-100 border-2 border-dashed border-slate-200 hover:border-slate-300 transition-all"
              @click="openAddSectionDialog"
            >
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
              </svg>
              {{ $t('course.addSection') || 'Agregar sección' }}
            </button>
          </div>
        </div>
      </div>

      <!-- Section Dialog: Add -->
      <Teleport to="body">
        <div
          v-if="sectionDialog.open && sectionDialog.mode === 'add'"
          class="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-hidden"
          @click.self="sectionDialog.open = false"
        >
          <div class="absolute inset-0 bg-black/50" />
          <div class="relative bg-white rounded-xl shadow-xl max-w-md w-full max-h-[90vh] flex flex-col overflow-hidden">
            <div class="shrink-0 px-6 pt-6">
              <h3 class="font-semibold text-lg text-slate-900">{{ $t('course.addSection') || 'Agregar sección' }}</h3>
            </div>
            <div class="modal-scroll flex-1 min-h-0 overflow-y-auto overscroll-contain px-6 py-4">
              <div class="space-y-4">
                <div>
                  <label class="block text-sm font-medium text-slate-700 mb-1">{{ $t('course.sectionTitle') || 'Título' }} *</label>
                  <input
                    v-model="sectionDialog.title"
                    type="text"
                    maxlength="200"
                    class="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                    :placeholder="$t('course.sectionTitlePrompt') || 'Nombre de la sección'"
                  />
                </div>
              </div>
            </div>
            <div class="shrink-0 flex justify-end gap-2 px-6 pb-6 pt-2">
              <button type="button" class="px-4 py-2 text-slate-600 hover:text-slate-800 font-medium" @click="sectionDialog.open = false">
                {{ $t('common.cancel') }}
              </button>
              <button
                type="button"
                class="px-4 py-2 bg-primary-600 text-white rounded-lg font-medium hover:bg-primary-700 disabled:opacity-50"
                :disabled="!sectionDialog.title?.trim() || sectionDialog.loading"
                @click="saveAddSection"
              >
                {{ sectionDialog.loading ? $t('common.loading') : $t('common.add') || 'Agregar' }}
              </button>
            </div>
          </div>
        </div>
      </Teleport>

      <!-- Section Dialog: Edit -->
      <Teleport to="body">
        <div
          v-if="sectionDialog.open && sectionDialog.mode === 'edit'"
          class="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-hidden"
          @click.self="sectionDialog.open = false"
        >
          <div class="absolute inset-0 bg-black/50" />
          <div class="relative bg-white rounded-xl shadow-xl max-w-md w-full max-h-[90vh] flex flex-col overflow-hidden">
            <div class="shrink-0 px-6 pt-6">
              <h3 class="font-semibold text-lg text-slate-900">{{ $t('course.editSection') || 'Editar sección' }}</h3>
            </div>
            <div class="modal-scroll flex-1 min-h-0 overflow-y-auto overscroll-contain px-6 py-4">
              <div class="space-y-4">
                <div>
                  <label class="block text-sm font-medium text-slate-700 mb-1">{{ $t('course.sectionTitle') || 'Título' }} *</label>
                  <input
                    v-model="sectionDialog.title"
                    type="text"
                    maxlength="200"
                    class="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                  />
                </div>
              </div>
            </div>
            <div class="shrink-0 flex justify-end gap-2 px-6 pb-6 pt-2">
              <button type="button" class="px-4 py-2 text-slate-600 hover:text-slate-800 font-medium" @click="sectionDialog.open = false">
                {{ $t('common.cancel') }}
              </button>
              <button
                type="button"
                class="px-4 py-2 bg-primary-600 text-white rounded-lg font-medium hover:bg-primary-700 disabled:opacity-50"
                :disabled="!sectionDialog.title?.trim() || sectionDialog.loading"
                @click="saveEditSection"
              >
                {{ sectionDialog.loading ? $t('common.loading') : $t('common.save') }}
              </button>
            </div>
          </div>
        </div>
      </Teleport>

      <!-- Lesson Dialog: Add / Edit -->
      <Teleport to="body">
        <div
          v-if="lessonDialog.open"
          class="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-hidden"
          @click.self="lessonDialog.open = false"
        >
          <div class="absolute inset-0 bg-black/50" />
          <div class="relative bg-white rounded-xl shadow-xl max-w-lg w-full max-h-[90vh] flex flex-col overflow-hidden">
            <div class="shrink-0 px-6 pt-6">
              <h3 class="font-semibold text-lg text-slate-900">
                {{ lessonDialog.mode === 'edit' ? ($t('course.editLesson') || 'Editar lección') : ($t('course.addLesson') || 'Agregar lección') }}
              </h3>
            </div>
            <div class="modal-scroll flex-1 min-h-0 overflow-y-auto overscroll-contain px-6 py-4">
              <div class="space-y-4">
              <div>
                <label class="block text-sm font-medium text-slate-700 mb-1">{{ $t('course.title') }} *</label>
                <input
                  v-model="lessonDialog.title"
                  type="text"
                  maxlength="200"
                  class="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                  :placeholder="$t('course.lessonTitlePrompt') || 'Título de la lección'"
                />
              </div>
              <div>
                <label class="block text-sm font-medium text-slate-700 mb-1">{{ $t('course.description') || 'Descripción' }}</label>
                <textarea
                  v-model="lessonDialog.description"
                  rows="3"
                  maxlength="2000"
                  class="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                  :placeholder="$t('course.lessonDescriptionPlaceholder') || 'Descripción de la lección'"
                />
              </div>
              <div>
                <label class="block text-sm font-medium text-slate-700 mb-1">{{ $t('course.video') || 'Video' }}</label>
                <div
                  :class="[
                    'border-2 border-dashed rounded-lg p-6 text-center transition-colors cursor-pointer',
                    lessonDialog.videoDragging ? 'border-primary-500 bg-primary-50' : 'border-slate-300 hover:border-slate-400 hover:bg-slate-50'
                  ]"
                  @click="lessonVideoInputRef?.click()"
                  @dragenter.prevent="lessonDialog.videoDragging = true"
                  @dragleave.prevent="lessonDialog.videoDragging = false"
                  @dragover.prevent
                  @drop.prevent="handleLessonVideoDrop"
                >
                  <input
                    ref="lessonVideoInputRef"
                    type="file"
                    accept="video/mp4,video/webm"
                    class="hidden"
                    @change="handleLessonVideoSelect"
                  />
                  <template v-if="lessonDialog.videoFile">
                    <p class="text-slate-700 font-medium">{{ lessonDialog.videoFile.name }}</p>
                    <p class="text-slate-500 text-sm">{{ (lessonDialog.videoFile.size / 1024 / 1024).toFixed(2) }} MB</p>
                    <button type="button" class="mt-2 text-red-600 text-sm hover:underline" @click.stop="lessonDialog.videoFile = null">
                      {{ $t('common.remove') || 'Quitar' }}
                    </button>
                  </template>
                  <template v-else-if="lessonDialog.mode === 'edit' && lessonDialog.editingLesson?.videoUrl">
                    <p class="text-slate-600 text-sm mb-2">{{ $t('course.currentVideo') || 'Video actual' }}</p>
                    <video
                      :src="lessonDialog.editingLesson.videoUrl"
                      controls
                      class="w-full max-h-32 rounded mb-2"
                      preload="metadata"
                    />
                    <p class="text-slate-500 text-xs">{{ $t('course.uploadNewToReplace') || 'Sube un nuevo video para reemplazar' }}</p>
                  </template>
                  <template v-else>
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-12 w-12 mx-auto text-slate-400 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                    </svg>
                    <p class="text-slate-600 font-medium">{{ $t('course.uploadVideo') || 'Subir video' }}</p>
                    <p class="text-slate-500 text-sm">MP4 o WebM (máx. 500MB)</p>
                  </template>
                </div>
                <p v-if="lessonDialog.videoError" class="text-red-600 text-sm mt-1">{{ lessonDialog.videoError }}</p>
              </div>
              <!-- Resources: en add mode se añaden archivos pendientes; al guardar se suben. En edit mode se listan y suben al instante. -->
              <div class="border-t border-slate-200 pt-4">
                <label class="block text-sm font-medium text-slate-700 mb-2">{{ $t('player.downloadableResources') || 'Recursos descargables' }}</label>
                <!-- Lista: en add mode = archivos pendientes; en edit = recursos ya guardados -->
                <ul v-if="lessonDialog.mode === 'add' ? lessonDialog.resourceFiles.length > 0 : lessonDialog.resources.length > 0" class="space-y-2 mb-3">
                  <template v-if="lessonDialog.mode === 'add'">
                    <li
                      v-for="item in lessonDialog.resourceFiles"
                      :key="item.id"
                      class="flex items-center justify-between py-2 px-3 rounded-lg bg-slate-50 border border-slate-200"
                    >
                      <span class="text-sm text-slate-700 truncate flex-1">{{ item.file.name }}</span>
                      <button
                        type="button"
                        @click="removePendingResource(item.id)"
                        class="text-red-600 hover:text-red-700 text-sm font-medium shrink-0 ml-2"
                      >
                        {{ $t('common.remove') || 'Quitar' }}
                      </button>
                    </li>
                  </template>
                  <template v-else>
                    <li
                      v-for="res in lessonDialog.resources"
                      :key="res.id"
                      class="flex items-center justify-between py-2 px-3 rounded-lg bg-slate-50 border border-slate-200"
                    >
                      <span class="text-sm text-slate-700 truncate flex-1">{{ res.fileName }}</span>
                      <button
                        type="button"
                        @click="deleteLessonResource(res)"
                        class="text-red-600 hover:text-red-700 text-sm font-medium shrink-0 ml-2"
                      >
                        {{ $t('common.remove') || 'Quitar' }}
                      </button>
                    </li>
                  </template>
                </ul>
                <div
                  :class="[
                    'border-2 border-dashed rounded-lg p-4 text-center cursor-pointer transition-colors',
                    lessonDialog.resourceUploading ? 'border-slate-200 bg-slate-50' : 'border-slate-300 hover:border-primary-400 hover:bg-primary-50/50'
                  ]"
                  @click="lessonResourceInputRef?.click()"
                >
                  <input
                    ref="lessonResourceInputRef"
                    type="file"
                    class="hidden"
                    accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.zip"
                    @change="handleLessonResourceSelect"
                  />
                  <p class="text-slate-600 text-sm">
                    {{ lessonDialog.resourceUploading ? $t('common.loading') : ($t('course.addResource') || 'Añadir recurso (PDF, DOC, XLS, etc.)') }}
                  </p>
                </div>
              </div>
            </div>
            </div>
            <div class="shrink-0 flex justify-end gap-2 px-6 pb-6 pt-2">
              <button type="button" class="px-4 py-2 text-slate-600 hover:text-slate-800 font-medium" @click="closeLessonDialog">
                {{ $t('common.cancel') }}
              </button>
              <button
                type="button"
                class="px-4 py-2 bg-primary-600 text-white rounded-lg font-medium hover:bg-primary-700 disabled:opacity-50"
                :disabled="!lessonDialog.title?.trim() || lessonDialog.loading"
                @click="lessonDialog.mode === 'edit' ? saveEditLesson() : saveAddLesson()"
              >
                {{ lessonDialog.loading ? $t('common.loading') : (lessonDialog.mode === 'edit' ? $t('common.save') : $t('common.add')) || (lessonDialog.mode === 'edit' ? 'Guardar' : 'Agregar') }}
              </button>
            </div>
          </div>
        </div>
      </Teleport>

      <!-- Video Preview Modal -->
      <Teleport to="body">
        <div
          v-if="videoPreviewLesson"
          class="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-hidden"
          @click.self="videoPreviewLesson = null"
        >
          <div class="absolute inset-0 bg-black/70" />
          <div class="relative bg-white rounded-xl shadow-xl max-w-4xl w-full max-h-[90vh] flex flex-col overflow-hidden">
            <div class="shrink-0 p-4 border-b border-slate-200 flex items-center justify-between">
              <h3 class="font-semibold text-slate-900">{{ videoPreviewLesson.title }}</h3>
              <button
                type="button"
                class="p-2 text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-lg"
                :aria-label="$t('common.close') || 'Cerrar'"
                @click="videoPreviewLesson = null"
              >
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div class="modal-scroll flex-1 min-h-0 overflow-y-auto overscroll-contain p-4">
              <p v-if="videoPreviewLesson.description" class="text-sm text-slate-600 mb-4">{{ videoPreviewLesson.description }}</p>
              <div class="rounded-xl overflow-hidden shadow-lg ring-1 ring-slate-200 bg-slate-900 aspect-video">
                <video
                  :src="videoPreviewLesson.videoUrl ?? undefined"
                  controls
                  autoplay
                  class="w-full h-full"
                  preload="metadata"
                  playsinline
                >
                  {{ $t('course.videoNotSupported') || 'Tu navegador no soporta el elemento de video.' }}
                </video>
              </div>
            </div>
          </div>
        </div>
      </Teleport>

      <!-- Confirm delete section -->
      <ConfirmDialog
        :open="confirmDeleteSection.open"
        :title="$t('course.deleteSection') || 'Eliminar sección'"
        :message="$t('course.deleteSectionConfirm') || '¿Eliminar esta sección y todas sus lecciones?'"
        :confirm-label="$t('common.delete') || 'Eliminar'"
        :cancel-label="$t('common.cancel')"
        variant="danger"
        @confirm="executeDeleteSection"
        @cancel="confirmDeleteSection.open = false"
      />

      <!-- Confirm delete lesson -->
      <ConfirmDialog
        :open="confirmDeleteLesson.open"
        :title="$t('course.deleteLesson') || 'Eliminar lección'"
        :message="$t('course.deleteLessonConfirm') || '¿Eliminar esta lección?'"
        :confirm-label="$t('common.delete') || 'Eliminar'"
        :cancel-label="$t('common.cancel')"
        variant="danger"
        @confirm="executeDeleteLesson"
        @cancel="confirmDeleteLesson.open = false"
      />

      <!-- Confirm delete quiz -->
      <ConfirmDialog
        :open="confirmDeleteQuiz.open"
        :title="$t('course.deleteQuiz') || 'Eliminar quiz'"
        :message="$t('course.deleteQuizConfirm') || '¿Eliminar este quiz?'"
        :confirm-label="$t('common.delete') || 'Eliminar'"
        :cancel-label="$t('common.cancel')"
        variant="danger"
        @confirm="executeDeleteQuiz"
        @cancel="confirmDeleteQuiz.open = false"
      />

      <!-- Quiz Dialog: Add / Edit -->
      <Teleport to="body">
        <div
          v-if="quizDialog.open"
          class="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-hidden"
          @click.self="quizDialog.open = false"
        >
          <div class="absolute inset-0 bg-black/50" />
          <div class="relative bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] flex flex-col overflow-hidden">
            <div class="shrink-0 px-6 pt-6">
              <h3 class="font-semibold text-lg text-slate-900">
                {{ quizDialog.mode === 'edit' ? ($t('course.editQuiz') || 'Editar quiz') : ($t('course.addQuiz') || 'Agregar quiz') }}
              </h3>
            </div>
            <div class="modal-scroll flex-1 min-h-0 overflow-y-auto overscroll-contain px-6 py-4">
              <div class="space-y-4">
              <div>
                <label class="block text-sm font-medium text-slate-700 mb-1">{{ $t('course.title') }} *</label>
                <input
                  v-model="quizDialog.title"
                  type="text"
                  maxlength="200"
                  class="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                  :placeholder="$t('course.quizTitlePlaceholder') || 'Título del quiz'"
                />
              </div>
              <div>
                <label class="block text-sm font-medium text-slate-700 mb-1">{{ $t('course.passingScore') || 'Puntuación para aprobar (%)' }}</label>
                <input
                  v-model.number="quizDialog.passingScore"
                  type="number"
                  min="0"
                  max="100"
                  class="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                />
              </div>
              <!-- Preguntas -->
              <div class="border-t border-slate-200 pt-4">
                <label class="block text-sm font-medium text-slate-700 mb-2">{{ $t('course.quizQuestions') || 'Preguntas' }}</label>
                <!-- Modo add: lista de preguntas pendientes -->
                <template v-if="quizDialog.mode === 'add'">
                  <div
                    v-for="(q, qIdx) in quizDialog.pendingQuestions"
                    :key="q.id"
                    class="mb-4 p-4 rounded-lg border border-slate-200 bg-slate-50/50 space-y-3"
                  >
                    <div class="flex justify-between items-start gap-2">
                      <span class="text-xs font-medium text-slate-500">{{ $t('course.questionText') }} {{ qIdx + 1 }}</span>
                      <button type="button" class="text-red-600 hover:text-red-700 text-sm" @click="removePendingQuizQuestion(q.id)">
                        {{ $t('course.deleteQuestion') || 'Eliminar' }}
                      </button>
                    </div>
                    <input
                      v-model="q.questionText"
                      type="text"
                      maxlength="2000"
                      class="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                      :placeholder="$t('course.questionText')"
                    />
                    <div>
                      <span class="text-xs text-slate-600">{{ $t('course.questionType') }}</span>
                      <select v-model="q.questionType" class="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-lg text-sm">
                        <option value="multiple_choice">{{ $t('course.multipleChoice') }}</option>
                        <option value="true_false">{{ $t('course.trueFalse') }}</option>
                      </select>
                    </div>
                    <template v-if="q.questionType === 'true_false'">
                      <div class="flex gap-2 items-center">
                        <label class="flex items-center gap-2 text-sm">
                          <input type="radio" :name="'correct-' + q.id" value="0" v-model="q.correctAnswer" />
                          {{ $t('course.trueFalse') === 'True / False' ? 'True' : 'Verdadero' }}
                        </label>
                        <label class="flex items-center gap-2 text-sm">
                          <input type="radio" :name="'correct-' + q.id" value="1" v-model="q.correctAnswer" />
                          {{ $t('course.trueFalse') === 'True / False' ? 'False' : 'Falso' }}
                        </label>
                      </div>
                    </template>
                    <template v-else>
                      <div class="space-y-2">
                        <span class="text-xs text-slate-600">{{ $t('course.optionPlaceholder') }}s ({{ $t('course.correctAnswer') }} = índice)</span>
                        <div v-for="(_opt, oIdx) in q.options" :key="oIdx" class="flex gap-2 items-center">
                          <input
                            v-model="q.options[oIdx]"
                            type="text"
                            class="flex-1 px-3 py-2 border border-slate-300 rounded-lg text-sm"
                            :placeholder="$t('course.optionPlaceholder') + ' ' + (oIdx + 1)"
                          />
                          <label class="flex items-center gap-1 text-sm whitespace-nowrap">
                            <input type="radio" :name="'correct-' + q.id" :value="String(oIdx)" v-model="q.correctAnswer" />
                            {{ $t('course.correctAnswer') }}
                          </label>
                        </div>
                        <button
                          v-if="q.options.length < 6"
                          type="button"
                          class="text-sm text-primary-600 hover:text-primary-700"
                          @click="q.options.push('')"
                        >
                          + {{ $t('course.addOption') }}
                        </button>
                      </div>
                    </template>
                  </div>
                  <button
                    type="button"
                    class="w-full py-2 border-2 border-dashed border-slate-300 rounded-lg text-slate-600 hover:border-primary-400 hover:text-primary-600 text-sm font-medium"
                    @click="addPendingQuizQuestion"
                  >
                    + {{ $t('course.addQuestion') }}
                  </button>
                </template>
                <!-- Modo edit: lista de preguntas existentes (con respuestas y correcta) + añadir -->
                <template v-else>
                  <ul v-if="quizDialog.editingQuiz?.questions?.length" class="space-y-4 mb-4">
                    <li
                      v-for="(quest, qIdx) in quizDialog.editingQuiz.questions"
                      :key="quest.id"
                      class="rounded-lg border border-slate-200 bg-slate-50 overflow-hidden"
                    >
                      <div class="flex items-start justify-between gap-2 px-4 py-3">
                        <p class="text-sm font-medium text-slate-800 flex-1">{{ qIdx + 1 }}. {{ quest.questionText }}</p>
                        <button
                          type="button"
                          class="text-red-600 hover:text-red-700 text-sm font-medium shrink-0"
                          @click="confirmDeleteQuizQuestion(quest, quizDialog.editingQuiz!, quizDialog.targetSection!)"
                        >
                          {{ $t('common.remove') }}
                        </button>
                      </div>
                      <div class="px-4 pb-3 pt-0">
                        <p class="text-xs text-slate-500 mb-1">{{ $t('course.correctAnswer') }}:</p>
                        <ul class="space-y-1">
                          <li
                            v-for="(opt, oIdx) in parseQuizOptions(quest.optionsJson)"
                            :key="oIdx"
                            :class="String(oIdx) === quest.correctAnswer ? 'text-green-700 font-medium' : 'text-slate-600'"
                            class="text-sm flex items-center gap-2"
                          >
                            <span v-if="String(oIdx) === quest.correctAnswer" class="text-green-600">✓</span>
                            {{ opt }}
                          </li>
                        </ul>
                      </div>
                    </li>
                  </ul>
                  <p v-else class="text-slate-500 text-sm mb-4">{{ $t('course.quizQuestions') === 'Questions' ? 'No questions yet.' : 'Aún no hay preguntas.' }}</p>
                  <div class="p-4 rounded-lg border border-primary-200 bg-primary-50/30 space-y-3">
                    <p class="text-sm font-medium text-slate-700">{{ $t('course.addQuestion') }}</p>
                    <input
                      v-model="quizDialog.newQuestionText"
                      type="text"
                      maxlength="2000"
                      class="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                      :placeholder="$t('course.questionText')"
                    />
                    <select v-model="quizDialog.newQuestionType" class="block w-full px-3 py-2 border border-slate-300 rounded-lg text-sm">
                      <option value="multiple_choice">{{ $t('course.multipleChoice') }}</option>
                      <option value="true_false">{{ $t('course.trueFalse') }}</option>
                    </select>
                    <template v-if="quizDialog.newQuestionType === 'true_false'">
                      <div class="flex gap-4">
                        <label class="flex items-center gap-2 text-sm"><input type="radio" v-model="quizDialog.newQuestionCorrect" value="0" /> {{ $t('course.trueFalse') === 'True / False' ? 'True' : 'Verdadero' }}</label>
                        <label class="flex items-center gap-2 text-sm"><input type="radio" v-model="quizDialog.newQuestionCorrect" value="1" /> {{ $t('course.trueFalse') === 'True / False' ? 'False' : 'Falso' }}</label>
                      </div>
                    </template>
                    <template v-else>
                      <div class="space-y-2">
                        <div v-for="(_opt, oIdx) in quizDialog.newQuestionOptions" :key="oIdx" class="flex gap-2">
                          <input v-model="quizDialog.newQuestionOptions[oIdx]" type="text" class="flex-1 px-3 py-2 border border-slate-300 rounded-lg text-sm" :placeholder="$t('course.optionPlaceholder') + ' ' + (oIdx + 1)" />
                          <label class="flex items-center gap-1"><input type="radio" :value="String(oIdx)" v-model="quizDialog.newQuestionCorrect" /> {{ $t('course.correctAnswer') }}</label>
                        </div>
                        <button v-if="quizDialog.newQuestionOptions.length < 6" type="button" class="text-sm text-primary-600" @click="quizDialog.newQuestionOptions.push('')">+ {{ $t('course.addOption') }}</button>
                      </div>
                    </template>
                    <button
                      type="button"
                      class="px-3 py-1.5 bg-primary-600 text-white rounded-lg text-sm font-medium disabled:opacity-50"
                      :disabled="!quizDialog.newQuestionText?.trim() || quizDialog.addingQuestion || (quizDialog.newQuestionType === 'multiple_choice' && !quizDialog.newQuestionOptions.every(o => o?.trim()))"
                      @click="addQuestionToQuiz"
                    >
                      {{ quizDialog.addingQuestion ? $t('common.loading') : $t('course.addQuestion') }}
                    </button>
                  </div>
                </template>
              </div>
            </div>
            </div>
            <div class="shrink-0 flex justify-end gap-2 px-6 pb-6 pt-2">
              <button type="button" class="px-4 py-2 text-slate-600 hover:text-slate-800 font-medium" @click="closeQuizDialog">
                {{ $t('common.cancel') }}
              </button>
              <button
                v-if="quizDialog.mode === 'add'"
                type="button"
                class="px-4 py-2 bg-primary-600 text-white rounded-lg font-medium hover:bg-primary-700 disabled:opacity-50"
                :disabled="!quizDialog.title?.trim() || quizDialog.loading"
                @click="saveAddQuiz"
              >
                {{ quizDialog.loading ? $t('common.loading') : ($t('common.add') || 'Agregar') }}
              </button>
              <button
                v-if="quizDialog.mode === 'edit'"
                type="button"
                class="px-4 py-2 bg-primary-600 text-white rounded-lg font-medium hover:bg-primary-700 disabled:opacity-50"
                :disabled="!quizDialog.title?.trim() || quizDialog.savingQuiz"
                @click="saveQuizChanges"
              >
                {{ quizDialog.savingQuiz ? $t('common.loading') : $t('common.save') }}
              </button>
            </div>
          </div>
        </div>
      </Teleport>

      <!-- Confirm delete quiz question -->
      <ConfirmDialog
        :open="confirmDeleteQuizQuestionDialog.open"
        :title="$t('course.deleteQuestion') || 'Eliminar pregunta'"
        :message="$t('course.deleteQuestionConfirm') || '¿Eliminar esta pregunta?'"
        :confirm-label="$t('common.delete')"
        :cancel-label="$t('common.cancel')"
        variant="danger"
        @confirm="executeDeleteQuizQuestion"
        @cancel="confirmDeleteQuizQuestionDialog.open = false"
      />
    </template>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useI18n } from "vue-i18n";
import { useBodyScrollLock } from "@/composables/useBodyScrollLock";
import ConfirmDialog from "@/components/ConfirmDialog.vue";
import { courseService, type CourseWithStructure, type CourseSection, type CourseQuizWithQuestions, type QuizQuestion } from "@/services/course.service";
import { mediaService } from "@/services/media.service";
import { instructorAnalyticsService, type CourseStats, type EnrolledStudent } from "@/services/instructorAnalytics.service";

const route = useRoute();
const router = useRouter();
const { t } = useI18n();

const course = ref<CourseWithStructure | null>(null);
const loading = ref(true);
const tab = ref<"info" | "structure" | "stats" | "lastApproved">("info");
const courseStats = ref<CourseStats | null>(null);
const statsLoading = ref(false);
const enrolledStudents = ref<EnrolledStudent[]>([]);
const enrolledStudentsLoading = ref(false);
const actionLoading = ref(false);
const infoSaving = ref(false);
const infoError = ref("");

const thumbnailInputRef = ref<HTMLInputElement | null>(null);
const thumbnailDragging = ref(false);
const thumbnailUploading = ref(false);
const thumbnailUploadError = ref("");

const sectionDialog = ref({
  open: false,
  mode: "add" as "add" | "edit",
  title: "",
  loading: false,
  editingSection: null as CourseSection | null,
});

const confirmDeleteSection = ref({
  open: false,
  section: null as { id: string; title: string } | null,
});

const confirmDeleteLesson = ref({
  open: false,
  lesson: null as { id: string; title: string } | null,
  section: null as { id: string; title: string } | null,
});

const confirmDeleteQuiz = ref({
  open: false,
  quiz: null as { id: string; title: string } | null,
  section: null as { id: string; title: string } | null,
});

type PendingQuizQuestion = {
  id: string;
  questionText: string;
  questionType: "multiple_choice" | "true_false";
  options: string[];
  correctAnswer: string;
};
const quizDialog = ref({
  open: false,
  mode: "add" as "add" | "edit",
  title: "",
  passingScore: 70,
  loading: false,
  savingQuiz: false,
  targetSection: null as CourseSection | null,
  pendingQuestions: [] as PendingQuizQuestion[],
  editingQuiz: null as CourseQuizWithQuestions | null,
  addingQuestion: false,
  newQuestionText: "",
  newQuestionType: "multiple_choice" as "multiple_choice" | "true_false",
  newQuestionOptions: ["", ""] as string[],
  newQuestionCorrect: "0",
});
const confirmDeleteQuizQuestionDialog = ref({
  open: false,
  question: null as QuizQuestion | null,
  quiz: null as CourseQuizWithQuestions | null,
  section: null as CourseSection | null,
});

type LessonResource = { id: string; fileUrl: string; fileName: string; sortOrder: number };
type LessonForEdit = {
  id: string;
  title: string;
  description?: string | null;
  videoUrl?: string | null;
  resources?: LessonResource[];
};
const lessonDialog = ref({
  open: false,
  mode: "add" as "add" | "edit",
  title: "",
  description: "",
  videoFile: null as File | null,
  videoDragging: false,
  videoError: "",
  resources: [] as LessonResource[],
  /** Archivos pendientes de subir al crear la lección (solo en modo add) */
  resourceFiles: [] as { id: string; file: File }[],
  resourceUploading: false,
  loading: false,
  targetSection: null as CourseSection | null,
  editingLesson: null as LessonForEdit | null,
});

const lessonVideoInputRef = ref<HTMLInputElement | null>(null);
const lessonResourceInputRef = ref<HTMLInputElement | null>(null);

const videoPreviewLesson = ref<{ id: string; title: string; description?: string | null; videoUrl?: string | null } | null>(null);

const anyModalOpen = computed(
  () =>
    sectionDialog.value.open ||
    lessonDialog.value.open ||
    quizDialog.value.open ||
    !!videoPreviewLesson.value
);
useBodyScrollLock(anyModalOpen);

const form = ref({
  title: "",
  description: "",
  thumbnailUrl: null as string | null,
  price: 0,
  language: "es",
  level: "beginner" as "beginner" | "intermediate" | "advanced",
  requirements: null as string | null,
  learningObjectives: null as string | null,
  targetAudience: null as string | null,
  categoryId: null as string | null,
  subcategoryId: null as string | null,
});
const tagsInput = ref("");

const subcategoriesForCategory = computed(() => {
  if (!form.value.categoryId || !course.value) return [];
  return course.value.subcategories.filter(
    (s) => s.categoryId === form.value.categoryId
  );
});

const canEdit = computed(() => {
  const s = course.value?.status;
  return s !== "pending_review";
});

const canSubmit = computed(() => {
  const s = course.value?.status;
  if (s === "draft" || s === "rejected") return true;
  if (s === "approved" || s === "published" || s === "unpublished") {
    return !!course.value?.hasUnapprovedEdits;
  }
  return false;
});
const canPublish = computed(() => {
  const s = course.value?.status;
  return s === "approved" || s === "unpublished";
});
const canUnpublish = computed(() => course.value?.status === "published");

const hasLastApproved = computed(() => !!course.value?.lastApprovedVersion);

function statusKey(status: string) {
  const map: Record<string, string> = {
    draft: "Draft",
    pending_review: "PendingReview",
    approved: "Approved",
    rejected: "Rejected",
    published: "Published",
    unpublished: "Unpublished",
  };
  return map[status] ?? status;
}

function avgProgress(s: { totalEnrollments: number; lessonsWatched: number; totalLessons: number }): number {
  if (s.totalEnrollments === 0 || s.totalLessons === 0) return 0;
  const avgLessons = s.lessonsWatched / s.totalEnrollments;
  return Math.round((avgLessons / s.totalLessons) * 100);
}

function avgProgressClass(s: { totalEnrollments: number; lessonsWatched: number; totalLessons: number }): string {
  const p = avgProgress(s);
  if (p >= 75) return "text-emerald-600";
  if (p >= 50) return "text-primary-600";
  if (p >= 25) return "text-amber-600";
  return "text-slate-600";
}

function formatCurrency(amount: number) {
  return new Intl.NumberFormat(undefined, {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
  }).format(amount);
}

async function fetchCourseStats() {
  const id = course.value?.id;
  if (!id) return;
  statsLoading.value = true;
  courseStats.value = null;
  try {
    courseStats.value = await instructorAnalyticsService.getCourseDetailStats(id);
  } catch {
    courseStats.value = null;
  } finally {
    statsLoading.value = false;
  }
}

async function fetchEnrolledStudents() {
  const id = course.value?.id;
  if (!id) return;
  enrolledStudentsLoading.value = true;
  enrolledStudents.value = [];
  try {
    enrolledStudents.value = await instructorAnalyticsService.getCourseEnrolledStudents(id);
  } catch {
    enrolledStudents.value = [];
  } finally {
    enrolledStudentsLoading.value = false;
  }
}

function formatEnrolledDate(iso: string) {
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
  }).format(new Date(iso));
}

function statusBadgeClass(status: string) {
  const map: Record<string, string> = {
    draft: "bg-slate-100 text-slate-800",
    pending_review: "bg-amber-100 text-amber-800",
    approved: "bg-green-100 text-green-800",
    rejected: "bg-red-100 text-red-800",
    published: "bg-blue-100 text-blue-800",
    unpublished: "bg-slate-100 text-slate-600",
  };
  return map[status] ?? "bg-slate-100 text-slate-800";
}

function syncForm() {
  if (!course.value) return;
  const c = course.value;
  form.value = {
    title: c.title,
    description: c.description,
    thumbnailUrl: c.thumbnailUrl,
    price: c.price,
    language: c.language,
    level: c.level,
    requirements: c.requirements,
    learningObjectives: c.learningObjectives,
    targetAudience: c.targetAudience,
    categoryId: c.categoryId,
    subcategoryId: c.subcategoryId,
  };
  tagsInput.value = (c.tags ?? []).join(", ");
}

async function fetchCourse() {
  const id = route.params.courseId as string;
  if (!id || id === "new") return;
  loading.value = true;
  try {
    course.value = await courseService.getCourse(id);
    syncForm();
  } catch {
    router.push("/instructor");
  } finally {
    loading.value = false;
  }
}

async function saveInfo() {
  if (!course.value) return;
  infoError.value = "";
  infoSaving.value = true;
  try {
    const tags = tagsInput.value
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    await courseService.updateCourse(course.value.id, {
      ...form.value,
      tags,
    });
    await fetchCourse();
  } catch (e) {
    infoError.value = e instanceof Error ? e.message : "Failed to save";
  } finally {
    infoSaving.value = false;
  }
}

async function submitForReview() {
  if (!course.value) return;
  actionLoading.value = true;
  try {
    await courseService.submitForReview(course.value.id);
    await fetchCourse();
  } finally {
    actionLoading.value = false;
  }
}

async function publish() {
  if (!course.value) return;
  actionLoading.value = true;
  try {
    await courseService.publish(course.value.id);
    await fetchCourse();
  } finally {
    actionLoading.value = false;
  }
}

async function unpublish() {
  if (!course.value) return;
  actionLoading.value = true;
  try {
    await courseService.unpublish(course.value.id);
    await fetchCourse();
  } finally {
    actionLoading.value = false;
  }
}

function handleThumbnailSelect(e: Event) {
  const input = e.target as HTMLInputElement;
  const file = input.files?.[0];
  if (file && course.value) uploadThumbnail(file);
  input.value = "";
}

function handleThumbnailDrop(e: DragEvent) {
  thumbnailDragging.value = false;
  const file = e.dataTransfer?.files?.[0];
  if (file && course.value) uploadThumbnail(file);
}

async function uploadThumbnail(file: File) {
  if (!course.value) return;
  thumbnailUploadError.value = "";
  thumbnailUploading.value = true;
  try {
    const { url } = await mediaService.uploadCourseThumbnail(course.value.id, file);
    form.value.thumbnailUrl = url;
    await courseService.updateCourse(course.value.id, { thumbnailUrl: url });
  } catch (e) {
    thumbnailUploadError.value = e instanceof Error ? e.message : "Error al subir";
  } finally {
    thumbnailUploading.value = false;
  }
}

function openAddSectionDialog() {
  sectionDialog.value = { open: true, mode: "add", title: "", loading: false, editingSection: null };
}

function openEditSectionDialog(section: CourseSection) {
  sectionDialog.value = { open: true, mode: "edit", title: section.title, loading: false, editingSection: section };
}

async function saveAddSection() {
  if (!sectionDialog.value.title?.trim() || !course.value) return;
  sectionDialog.value.loading = true;
  try {
    await courseService.addSection(course.value.id, sectionDialog.value.title.trim());
    sectionDialog.value.open = false;
    await fetchCourse();
  } finally {
    sectionDialog.value.loading = false;
  }
}

async function saveEditSection() {
  const { editingSection, title } = sectionDialog.value;
  if (!title?.trim() || !editingSection || !course.value) return;
  sectionDialog.value.loading = true;
  try {
    await courseService.updateSection(course.value.id, editingSection.id, { title: title.trim() });
    sectionDialog.value.open = false;
    await fetchCourse();
  } finally {
    sectionDialog.value.loading = false;
  }
}

function deleteSectionConfirm(section: { id: string; title: string }) {
  confirmDeleteSection.value.section = section;
  confirmDeleteSection.value.open = true;
}

function executeDeleteSection() {
  const section = confirmDeleteSection.value.section;
  confirmDeleteSection.value.open = false;
  confirmDeleteSection.value.section = null;
  if (!section || !course.value) return;
  courseService.deleteSection(course.value.id, section.id).then(() => fetchCourse());
}

function deleteLessonConfirm(
  lesson: { id: string; title: string },
  section: { id: string; title: string }
) {
  confirmDeleteLesson.value.lesson = lesson;
  confirmDeleteLesson.value.section = section;
  confirmDeleteLesson.value.open = true;
}

function executeDeleteLesson() {
  const { lesson, section } = confirmDeleteLesson.value;
  confirmDeleteLesson.value.open = false;
  confirmDeleteLesson.value.lesson = null;
  confirmDeleteLesson.value.section = null;
  if (!lesson || !section || !course.value) return;
  courseService
    .deleteLesson(course.value.id, section.id, lesson.id)
    .then(() => fetchCourse())
    .catch((e) => console.error(e));
}

function parseQuizOptions(optionsJson: string): string[] {
  try {
    const arr = JSON.parse(optionsJson);
    return Array.isArray(arr) ? arr.map((o) => String(o ?? "")) : [];
  } catch {
    return [];
  }
}

function openAddQuizDialog(section: CourseSection) {
  quizDialog.value = {
    open: true,
    mode: "add",
    title: "",
    passingScore: 70,
    loading: false,
    savingQuiz: false,
    targetSection: section,
    pendingQuestions: [],
    editingQuiz: null,
    addingQuestion: false,
    newQuestionText: "",
    newQuestionType: "multiple_choice",
    newQuestionOptions: ["", ""],
    newQuestionCorrect: "0",
  };
}

function openEditQuizDialog(quiz: CourseQuizWithQuestions, section: CourseSection) {
  quizDialog.value = {
    open: true,
    mode: "edit",
    title: quiz.title,
    passingScore: quiz.passingScore,
    loading: false,
    savingQuiz: false,
    targetSection: section,
    pendingQuestions: [],
    editingQuiz: quiz,
    addingQuestion: false,
    newQuestionText: "",
    newQuestionType: "multiple_choice",
    newQuestionOptions: ["", ""],
    newQuestionCorrect: "0",
  };
}

async function saveQuizChanges() {
  const { title, passingScore, editingQuiz, targetSection } = quizDialog.value;
  if (!editingQuiz || !targetSection || !course.value || !title?.trim()) return;
  quizDialog.value.savingQuiz = true;
  try {
    await courseService.updateQuiz(course.value.id, targetSection.id, editingQuiz.id, {
      title: title.trim(),
      passingScore: Math.min(100, Math.max(0, Number(passingScore) ?? 70)),
    });
    await fetchCourse();
    const updated = course.value?.structure?.find((s) => s.section.id === targetSection.id)?.quizzes?.find((q) => q.id === editingQuiz.id);
    if (updated) quizDialog.value.editingQuiz = updated;
    quizDialog.value.title = updated?.title ?? title;
    quizDialog.value.passingScore = updated?.passingScore ?? passingScore;
  } finally {
    quizDialog.value.savingQuiz = false;
  }
}

function closeQuizDialog() {
  quizDialog.value.open = false;
  quizDialog.value.targetSection = null;
  quizDialog.value.editingQuiz = null;
}

function addPendingQuizQuestion() {
  const opts = ["", ""];
  quizDialog.value.pendingQuestions = [
    ...quizDialog.value.pendingQuestions,
    {
      id: crypto.randomUUID(),
      questionText: "",
      questionType: "multiple_choice",
      options: opts,
      correctAnswer: "0",
    },
  ];
}

function removePendingQuizQuestion(id: string) {
  quizDialog.value.pendingQuestions = quizDialog.value.pendingQuestions.filter((q) => q.id !== id);
}

async function saveAddQuiz() {
  const { title, passingScore, targetSection, pendingQuestions } = quizDialog.value;
  if (!title?.trim() || !targetSection || !course.value) return;
  quizDialog.value.loading = true;
  try {
    const quiz = await courseService.addQuiz(course.value.id, targetSection.id, {
      title: title.trim(),
      passingScore: Math.min(100, Math.max(0, Number(passingScore) || 70)),
    });
    const trueFalseOptions = t("course.trueFalse") === "True / False" ? ["True", "False"] : ["Verdadero", "Falso"];
    for (const q of pendingQuestions) {
      const options = q.questionType === "true_false" ? trueFalseOptions : q.options.map((o) => (o ?? "").trim()).filter(Boolean);
      if (options.length < 2 || !q.questionText.trim()) continue;
      await courseService.addQuizQuestion(course.value.id, targetSection.id, quiz.id, {
        questionText: q.questionText.trim(),
        questionType: q.questionType,
        options,
        correctAnswer: q.correctAnswer,
      });
    }
    closeQuizDialog();
    await fetchCourse();
  } catch (e) {
    console.error(e);
  } finally {
    quizDialog.value.loading = false;
  }
}

function deleteQuizConfirm(quiz: { id: string; title: string }, section: { id: string; title: string }) {
  confirmDeleteQuiz.value.quiz = quiz;
  confirmDeleteQuiz.value.section = section;
  confirmDeleteQuiz.value.open = true;
}

function executeDeleteQuiz() {
  const { quiz, section } = confirmDeleteQuiz.value;
  confirmDeleteQuiz.value.open = false;
  confirmDeleteQuiz.value.quiz = null;
  confirmDeleteQuiz.value.section = null;
  if (!quiz || !section || !course.value) return;
  courseService
    .deleteQuiz(course.value.id, section.id, quiz.id)
    .then(() => fetchCourse())
    .catch((e) => console.error(e));
}

function confirmDeleteQuizQuestion(question: QuizQuestion, quiz: CourseQuizWithQuestions, section: CourseSection) {
  confirmDeleteQuizQuestionDialog.value.question = question;
  confirmDeleteQuizQuestionDialog.value.quiz = quiz;
  confirmDeleteQuizQuestionDialog.value.section = section;
  confirmDeleteQuizQuestionDialog.value.open = true;
}

async function executeDeleteQuizQuestion() {
  const { question, quiz, section } = confirmDeleteQuizQuestionDialog.value;
  confirmDeleteQuizQuestionDialog.value.open = false;
  confirmDeleteQuizQuestionDialog.value.question = null;
  confirmDeleteQuizQuestionDialog.value.quiz = null;
  confirmDeleteQuizQuestionDialog.value.section = null;
  if (!question || !quiz || !section || !course.value) return;
  await courseService.deleteQuizQuestion(course.value.id, section.id, quiz.id, question.id);
  await fetchCourse();
  const updated = course.value?.structure?.find((s) => s.section.id === section.id)?.quizzes?.find((q) => q.id === quiz.id);
  if (updated) quizDialog.value.editingQuiz = updated;
}

async function addQuestionToQuiz() {
  const { editingQuiz, targetSection, newQuestionText, newQuestionType, newQuestionOptions, newQuestionCorrect } = quizDialog.value;
  if (!editingQuiz || !targetSection || !course.value || !newQuestionText.trim()) return;
  const trueFalseOptions = t("course.trueFalse") === "True / False" ? ["True", "False"] : ["Verdadero", "Falso"];
  const options = newQuestionType === "true_false" ? trueFalseOptions : newQuestionOptions.map((o) => (o ?? "").trim()).filter(Boolean);
  if (options.length < 2) return;
  quizDialog.value.addingQuestion = true;
  try {
    await courseService.addQuizQuestion(course.value.id, targetSection.id, editingQuiz.id, {
      questionText: newQuestionText.trim(),
      questionType: newQuestionType,
      options,
      correctAnswer: newQuestionCorrect,
    });
    await fetchCourse();
    const updated = course.value?.structure?.find((s) => s.section.id === targetSection.id)?.quizzes?.find((q) => q.id === editingQuiz.id);
    if (updated) quizDialog.value.editingQuiz = updated;
    quizDialog.value.newQuestionText = "";
    quizDialog.value.newQuestionOptions = ["", ""];
    quizDialog.value.newQuestionCorrect = "0";
  } finally {
    quizDialog.value.addingQuestion = false;
  }
}

function openVideoPreview(lesson: { id: string; title: string; description?: string | null; videoUrl?: string | null }) {
  if (!lesson.videoUrl) return;
  videoPreviewLesson.value = lesson;
}

function openAddLessonDialog(section: CourseSection) {
  lessonDialog.value = {
    resources: [],
    resourceFiles: [],
    resourceUploading: false,
    open: true,
    mode: "add",
    title: "",
    description: "",
    videoFile: null,
    videoDragging: false,
    videoError: "",
    loading: false,
    targetSection: section,
    editingLesson: null,
  };
  lessonVideoInputRef.value && (lessonVideoInputRef.value.value = "");
  lessonResourceInputRef.value && (lessonResourceInputRef.value.value = "");
}

function openEditLessonDialog(lesson: LessonForEdit, section: CourseSection) {
  lessonDialog.value = {
    open: true,
    mode: "edit",
    title: lesson.title,
    description: lesson.description ?? "",
    videoFile: null,
    videoDragging: false,
    videoError: "",
    resources: [...(lesson.resources ?? [])],
    resourceFiles: [],
    resourceUploading: false,
    loading: false,
    targetSection: section,
    editingLesson: lesson,
  };
  lessonVideoInputRef.value && (lessonVideoInputRef.value.value = "");
  lessonResourceInputRef.value && (lessonResourceInputRef.value.value = "");
}

function closeLessonDialog() {
  lessonDialog.value.open = false;
  lessonDialog.value.targetSection = null;
  lessonDialog.value.editingLesson = null;
  lessonDialog.value.videoFile = null;
  lessonDialog.value.resourceFiles = [];
  lessonVideoInputRef.value && (lessonVideoInputRef.value.value = "");
  lessonResourceInputRef.value && (lessonResourceInputRef.value.value = "");
}

async function handleLessonResourceSelect(e: Event) {
  const input = e.target as HTMLInputElement;
  const file = input.files?.[0];
  if (!file || !course.value || !lessonDialog.value.targetSection) return;
  input.value = "";
  if (lessonDialog.value.mode === "add") {
    lessonDialog.value.resourceFiles = [
      ...lessonDialog.value.resourceFiles,
      { id: crypto.randomUUID(), file },
    ];
    return;
  }
  if (!lessonDialog.value.editingLesson) return;
  lessonDialog.value.resourceUploading = true;
  try {
    const { url, fileName } = await mediaService.uploadLessonResource(
      course.value.id,
      lessonDialog.value.editingLesson.id,
      file
    );
    const res = await courseService.addResource(
      course.value.id,
      lessonDialog.value.targetSection.id,
      lessonDialog.value.editingLesson.id,
      { fileUrl: url, fileName }
    );
    lessonDialog.value.resources = [...lessonDialog.value.resources, res];
    if (lessonDialog.value.editingLesson) {
      lessonDialog.value.editingLesson.resources = lessonDialog.value.resources;
    }
  } catch {
    /* ignore */
  } finally {
    lessonDialog.value.resourceUploading = false;
  }
}

function removePendingResource(id: string) {
  lessonDialog.value.resourceFiles = lessonDialog.value.resourceFiles.filter((r) => r.id !== id);
}

async function deleteLessonResource(res: LessonResource) {
  if (!course.value || !lessonDialog.value.targetSection || !lessonDialog.value.editingLesson) return;
  try {
    await courseService.deleteResource(
      course.value.id,
      lessonDialog.value.targetSection.id,
      lessonDialog.value.editingLesson.id,
      res.id
    );
    lessonDialog.value.resources = lessonDialog.value.resources.filter((r) => r.id !== res.id);
    if (lessonDialog.value.editingLesson) {
      lessonDialog.value.editingLesson.resources = lessonDialog.value.resources;
    }
  } catch {
    /* ignore */
  }
}

function handleLessonVideoSelect(e: Event) {
  const input = e.target as HTMLInputElement;
  const file = input.files?.[0];
  if (file && (file.type === "video/mp4" || file.type === "video/webm")) {
    lessonDialog.value.videoFile = file;
    lessonDialog.value.videoError = "";
  } else if (file) {
    lessonDialog.value.videoError = "Solo MP4 o WebM";
  }
}

function handleLessonVideoDrop(e: DragEvent) {
  lessonDialog.value.videoDragging = false;
  const file = e.dataTransfer?.files?.[0];
  if (file && (file.type === "video/mp4" || file.type === "video/webm")) {
    lessonDialog.value.videoFile = file;
    lessonDialog.value.videoError = "";
  } else if (file) {
    lessonDialog.value.videoError = "Solo MP4 o WebM";
  }
}

async function saveAddLesson() {
  const { title, description, videoFile, targetSection, resourceFiles } = lessonDialog.value;
  if (!title?.trim() || !targetSection || !course.value) return;
  lessonDialog.value.loading = true;
  lessonDialog.value.videoError = "";
  try {
    const lesson = await courseService.addLesson(course.value.id, targetSection.id, {
      title: title.trim(),
      description: description?.trim() || null,
    });
    if (videoFile) {
      const { url } = await mediaService.uploadLessonVideo(course.value.id, lesson.id, videoFile);
      await courseService.updateLesson(course.value.id, targetSection.id, lesson.id, { videoUrl: url });
    }
    for (const { file } of resourceFiles) {
      const { url, fileName } = await mediaService.uploadLessonResource(
        course.value.id,
        lesson.id,
        file
      );
      await courseService.addResource(
        course.value.id,
        targetSection.id,
        lesson.id,
        { fileUrl: url, fileName }
      );
    }
    closeLessonDialog();
    await fetchCourse();
  } catch (e) {
    lessonDialog.value.videoError = e instanceof Error ? e.message : "Error al crear lección";
  } finally {
    lessonDialog.value.loading = false;
  }
}

async function saveEditLesson() {
  const { title, description, videoFile, targetSection, editingLesson } = lessonDialog.value;
  if (!title?.trim() || !targetSection || !editingLesson || !course.value) return;
  lessonDialog.value.loading = true;
  lessonDialog.value.videoError = "";
  try {
    const updates: { title?: string; description?: string | null; videoUrl?: string | null } = {
      title: title.trim(),
      description: description?.trim() || null,
    };
    if (videoFile) {
      const { url } = await mediaService.uploadLessonVideo(course.value.id, editingLesson.id, videoFile);
      updates.videoUrl = url;
    }
    await courseService.updateLesson(course.value.id, targetSection.id, editingLesson.id, updates);
    closeLessonDialog();
    await fetchCourse();
  } catch (e) {
    lessonDialog.value.videoError = e instanceof Error ? e.message : "Error al guardar lección";
  } finally {
    lessonDialog.value.loading = false;
  }
}

onMounted(fetchCourse);
watch(() => route.params.courseId, fetchCourse);
watch(tab, (newTab) => {
  if (newTab === "stats" && course.value) {
    fetchCourseStats();
    fetchEnrolledStudents();
  }
});
</script>
