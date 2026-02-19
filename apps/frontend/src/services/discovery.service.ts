import { api, ApiError } from "./api";
import type {
  DiscoverFilters,
  DiscoverCourseCard,
  AutocompleteSuggestion,
  CourseDetailForStudent,
  InstructorPublicProfile,
  PaginatedMeta,
  PublicBanner,
} from "@/types/discovery";

function buildQueryString(params: Record<string, string | number | undefined>): string {
  const search = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== "" && v !== "all") {
      search.set(k, String(v));
    }
  }
  const qs = search.toString();
  return qs ? `?${qs}` : "";
}

export const discoveryService = {
  async discoverCourses(filters: DiscoverFilters) {
    const params: Record<string, string | number | undefined> = {
      q: filters.q,
      category: filters.category,
      subcategory: filters.subcategory,
      price: filters.price ?? "all",
      level: filters.level,
      language: filters.language,
      rating: filters.rating,
      durationMin: filters.durationMin,
      durationMax: filters.durationMax,
      sort: filters.sort ?? "recent",
      page: filters.page ?? 1,
      limit: filters.limit ?? 12,
    };
    const res = await api.get<{
      success: boolean;
      data: DiscoverCourseCard[];
      meta: PaginatedMeta;
    }>(`/discover/courses${buildQueryString(params)}`);
    if (!("data" in res) || !("meta" in res)) {
      throw new ApiError("Invalid response format", undefined, 500);
    }
    return { items: res.data, meta: res.meta };
  },

  async autocomplete(q: string, limit = 5): Promise<AutocompleteSuggestion[]> {
    if (!q || q.trim().length === 0) return [];
    const res = await api.get<{
      success: boolean;
      data: { suggestions: AutocompleteSuggestion[] };
    }>(`/discover/autocomplete?q=${encodeURIComponent(q.trim())}&limit=${limit}`);
    const suggestions = res.data?.suggestions;
    return Array.isArray(suggestions) ? suggestions : [];
  },

  async getRecommended(limit = 8) {
    const res = await api.get<{
      success: boolean;
      data: { courses: DiscoverCourseCard[] };
    }>(`/discover/recommended?limit=${limit}`);
    return res.data?.courses ?? [];
  },

  async getTrending(limit = 8) {
    const res = await api.get<{
      success: boolean;
      data: { courses: DiscoverCourseCard[] };
    }>(`/discover/trending?limit=${limit}`);
    return res.data?.courses ?? [];
  },

  async getBanners() {
    const res = await api.get<{
      success: boolean;
      data: { banners: PublicBanner[] };
    }>("/discover/banners");
    return res.data?.banners ?? [];
  },

  async getCourse(courseId: string) {
    const res = await api.get<{ success: boolean; data: CourseDetailForStudent }>(
      `/discover/courses/${courseId}`
    );
    return res.data;
  },

  async getInstructorProfile(instructorId: string) {
    const res = await api.get<{ success: boolean; data: InstructorPublicProfile }>(
      `/instructors/${instructorId}/public`
    );
    return res.data;
  },
};
