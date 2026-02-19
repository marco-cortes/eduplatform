<template>
  <div class="space-y-8">
    <div v-if="loading" class="animate-pulse h-[200px] max-w-[640px] bg-slate-200 rounded-2xl mx-auto" style="aspect-ratio: 279.4/215.9;" />
    <div v-else-if="error" class="rounded-xl bg-red-50 border border-red-200 p-6 text-red-700 max-w-xl mx-auto">{{ error }}</div>
    <template v-else-if="cert">
      <div class="flex flex-col items-center gap-6">
        <!-- Certificate - horizontal, platform blue theme -->
        <!-- Tamaño carta horizontal: 8.5" × 11" → landscape 279.4 × 215.9 mm -->
        <div
          ref="certificateRef"
          class="certificate-paper relative w-full max-w-[640px] h-[480px] flex flex-col overflow-hidden rounded-xl bg-white border-2 border-primary-200"
          style="aspect-ratio: 279.4/215.9;"
        >
          <!-- Top accent bar -->
          <div class="h-1.5 w-full bg-gradient-to-r from-primary-500 to-primary-600 shrink-0" />

          <div class="flex flex-col items-center min-h-0 px-4 sm:px-6 py-3 sm:py-4">
            <!-- Left: badge + certificate type + course -->
            <div class="flex flex-col items-center gap-3 min-w-0">
              <div class="w-12 h-12 sm:w-14 sm:h-14 rounded-lg bg-primary-100 border-2 border-primary-300 flex items-center justify-center shrink-0 mt-[50px]">
                <svg class="w-6 h-6 sm:w-8 sm:h-8 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
                </svg>
              </div>
              <div class="min-w-0 text-center">
                <p class="text-[10px] sm:text-xs font-semibold uppercase tracking-wider text-primary-600">
                  {{ $t('certificate.title') }}
                </p>
                <h1 class="text-sm sm:text-base font-display font-bold text-slate-800 leading-tight break-words mt-[50px]">
                  {{ cert.courseTitle ?? '—' }}
                </h1>
              </div>
            </div>

            <!-- <div class="w-px bg-primary-200 self-stretch shrink-0 my-2" /> -->

            <!-- Right: recipient + completed + date -->
            <div class="flex-1 flex flex-col items-center justify-center text-center px-2 sm:px-4 min-w-0">
              <p class="text-base sm:text-lg font-display font-bold text-slate-900 leading-tight break-words">
                {{ cert.userName ?? $t('certificate.recipient') }}
              </p>
              <p class="text-slate-600 text-xs mt-[80px]">{{ $t('certificate.courseCompleted') }}</p>
              <p class="text-primary-700 text-xs font-medium mt-0.5">{{ $t('certificate.completedOn') }} {{ formatDate(cert.issuedAt) }}</p>
            </div>
          </div>

          <!-- Footer -->
          <div class="mt-auto mb-0 flex flex-wrap items-center justify-center gap-x-4 gap-y-0.5 py-2 px-3 bg-primary-50 border-t border-primary-100">
            <span class="text-[10px] font-mono text-primary-700">{{ cert.certificateNumber }}</span>
            <span class="text-[10px] text-primary-600">{{ $t('certificate.verifyAt') }} {{ validateUrl }}</span>
          </div>
        </div>

        <!-- Actions -->
        <div class="flex flex-wrap items-center justify-center gap-4">
          <button
            type="button"
            @click="downloadPdf"
            :disabled="downloadingPdf"
            class="inline-flex items-center gap-2 px-6 py-3 bg-primary-600 text-white font-medium rounded-xl hover:bg-primary-700 disabled:opacity-60 shadow-lg shadow-primary-900/20"
          >
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            {{ downloadingPdf ? $t('common.loading') : $t('certificate.downloadPdf') }}
          </button>
          <router-link
            :to="{ name: 'purchased-course', params: { enrollmentId: route.params.enrollmentId } }"
            class="inline-flex items-center gap-2 px-5 py-2.5 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-xl font-medium transition-colors"
          >
            {{ $t('myCourses.backToMyCourses') }}
          </router-link>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from "vue";
import { useRoute } from "vue-router";
import { certificateService, type CertificateData } from "@/services/certificate.service";
import html2canvas from "html2canvas";
import { jsPDF } from "jspdf";

const route = useRoute();
const enrollmentId = computed(() => route.params.enrollmentId as string);
const cert = ref<CertificateData | null>(null);
const loading = ref(true);
const error = ref<string | null>(null);
const certificateRef = ref<HTMLElement | null>(null);
const downloadingPdf = ref(false);

const validateUrl = computed(() => {
  if (typeof window === "undefined") return "";
  return `${window.location.origin}/certificates/validate`;
});

function formatDate(s: string) {
  return new Date(s).toLocaleDateString(undefined, {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

async function downloadPdf() {
  const el = certificateRef.value;
  if (!el || !cert.value) return;
  downloadingPdf.value = true;
  try {
    const canvas = await html2canvas(el, {
      scale: 2,
      useCORS: true,
      logging: false,
      backgroundColor: "#ffffff",
    });
    const imgData = canvas.toDataURL("image/jpeg", 0.95);
    const pdf = new jsPDF({
      orientation: "landscape",
      unit: "mm",
      format: "letter",
    });
    const pdfW = pdf.internal.pageSize.getWidth();
    const pdfH = pdf.internal.pageSize.getHeight();
    const ratio = canvas.width / canvas.height;
    let imgW = pdfW;
    let imgH = imgW / ratio;
    if (imgH > pdfH) {
      imgH = pdfH;
      imgW = imgH * ratio;
    }
    const x = (pdfW - imgW) / 2;
    const y = (pdfH - imgH) / 2;
    pdf.addImage(imgData, "JPEG", x, y, imgW, imgH);
    const fileName = `certificado-${(cert.value.courseTitle ?? "curso").replace(/[^a-z0-9]/gi, "-").toLowerCase()}.pdf`;
    pdf.save(fileName);
  } catch (e) {
    error.value = e instanceof Error ? e.message : "Failed to generate PDF";
  } finally {
    downloadingPdf.value = false;
  }
}

onMounted(async () => {
  const id = enrollmentId.value;
  if (!id) {
    error.value = "Enrollment not found";
    loading.value = false;
    return;
  }
  try {
    cert.value = await certificateService.getCertificate(id);
    if (!cert.value) error.value = "Certificate not available";
  } catch (e) {
    error.value = e instanceof Error ? e.message : "Failed to load certificate";
  } finally {
    loading.value = false;
  }
});
</script>

<style scoped>
.certificate-paper {
  box-shadow: 0 20px 40px -12px rgb(2 132 199 / 0.15);
}
@media print {
  .certificate-paper {
    box-shadow: none;
  }
}
</style>
