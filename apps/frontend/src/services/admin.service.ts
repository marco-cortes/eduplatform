import { api } from "./api";

export type AnalyticsMetrics = {
  gmv: number;
  newUsers: number;
  activeCourses: number;
  activeUsers: number;
  monthlyGrowth: { month: string; gmv: number; newUsers: number }[];
  period: { start: string; end: string };
};

export type UserListItem = {
  id: string;
  email: string;
  role: string;
  status: string | null;
  createdAt: string;
  displayName: string | null;
};

export type Coupon = {
  id: string;
  code: string;
  discountType: "percentage" | "fixed";
  discountValue: number;
  currency: string;
  minPurchase: number;
  maxUses: number | null;
  usesCount: number;
  validFrom: string | null;
  validUntil: string | null;
  active: boolean;
};

export type Banner = {
  id: string;
  title: string;
  subtitle: string | null;
  imageUrl: string | null;
  linkUrl: string | null;
  linkText: string | null;
  position: number;
  active: boolean;
  startAt: string | null;
  endAt: string | null;
};

export type CmsPage = {
  id: string;
  slug: string;
  title: string;
  content: string;
  metaDescription: string | null;
  published: boolean;
};

export type Category = { id: string; name: string; slug: string };
export type Subcategory = { id: string; categoryId: string; name: string; slug: string };

export const adminApi = {
  getAnalytics(params?: { periodStart?: string; periodEnd?: string; months?: number }) {
    const q = new URLSearchParams();
    if (params?.periodStart) q.set("periodStart", params.periodStart);
    if (params?.periodEnd) q.set("periodEnd", params.periodEnd);
    if (params?.months) q.set("months", String(params.months));
    return api.get<{ success: true; data: AnalyticsMetrics }>(`/admin/analytics?${q}`).then((r) => (r as { data: AnalyticsMetrics }).data);
  },

  getUsers(params?: { page?: number; limit?: number; search?: string; role?: string; status?: string }) {
    const q = new URLSearchParams();
    if (params?.page) q.set("page", String(params.page));
    if (params?.limit) q.set("limit", String(params.limit));
    if (params?.search) q.set("search", params.search ?? "");
    if (params?.role) q.set("role", params.role);
    if (params?.status) q.set("status", params.status);
    return api.get<{ success: true; data: UserListItem[]; meta: { page: number; limit: number; total: number; totalPages: number } }>(`/admin/users?${q}`);
  },

  suspendUser(userId: string) {
    return api.post<{ success: true }>("/admin/users/suspend", { userId });
  },

  unsuspendUser(userId: string) {
    return api.post<{ success: true }>("/admin/users/unsuspend", { userId });
  },

  getCategories() {
    return api.get<{ success: true; data: { categories: Category[]; subcategories: Subcategory[] } }>("/admin/categories").then((r) => (r as { data: { categories: Category[]; subcategories: Subcategory[] } }).data);
  },

  createCategory(data: { name: string; slug: string }) {
    return api.post<{ success: true; data: { id: string } }>("/admin/categories", data);
  },

  updateCategory(id: string, data: Partial<{ name: string; slug: string }>) {
    return api.patch<{ success: true }>(`/admin/categories/${id}`, data);
  },

  deleteCategory(id: string) {
    return api.delete<{ success: true }>(`/admin/categories/${id}`);
  },

  createSubcategory(data: { categoryId: string; name: string; slug: string }) {
    return api.post<{ success: true; data: { id: string } }>("/admin/subcategories", data);
  },

  updateSubcategory(id: string, data: Partial<{ name: string; slug: string; categoryId: string }>) {
    return api.patch<{ success: true }>(`/admin/subcategories/${id}`, data);
  },

  deleteSubcategory(id: string) {
    return api.delete<{ success: true }>(`/admin/subcategories/${id}`);
  },

  getCoupons(page = 1, limit = 20) {
    return api.get<{ success: true; data: Coupon[]; meta: { page: number; limit: number; total: number; totalPages: number } }>(`/admin/coupons?page=${page}&limit=${limit}`);
  },

  createCoupon(data: { code: string; discountType: "percentage" | "fixed"; discountValue: number; currency?: string; minPurchase?: number; maxUses?: number; validFrom?: string; validUntil?: string }) {
    return api.post<{ success: true; data: Coupon }>("/admin/coupons", data);
  },

  updateCoupon(id: string, data: Partial<Coupon & { active?: boolean }>) {
    return api.patch<{ success: true }>(`/admin/coupons/${id}`, data);
  },

  deleteCoupon(id: string) {
    return api.delete<{ success: true }>(`/admin/coupons/${id}`);
  },

  getBanners() {
    return api.get<{ success: true; data: { banners: Banner[] } }>("/admin/banners").then((r) => (r as { data: { banners: Banner[] } }).data.banners);
  },

  async uploadBannerImage(file: File): Promise<{ url: string }> {
    const formData = new FormData();
    formData.append("file", file);
    const res = await api.post<{ success: boolean; data: { url: string } }>("/media/admin/banner-image", formData);
    return (res as { data: { url: string } }).data;
  },

  createBanner(data: Partial<Banner>) {
    return api.post<{ success: true; data: Banner }>("/admin/banners", data);
  },

  updateBanner(id: string, data: Partial<Banner>) {
    return api.patch<{ success: true }>(`/admin/banners/${id}`, data);
  },

  deleteBanner(id: string) {
    return api.delete<{ success: true }>(`/admin/banners/${id}`);
  },

  getCmsPages(page = 1, limit = 20) {
    return api.get<{ success: true; data: CmsPage[]; meta: { page: number; limit: number; total: number; totalPages: number } }>(`/admin/cms/pages?page=${page}&limit=${limit}`);
  },

  createCmsPage(data: { slug: string; title: string; content: string; metaDescription?: string; published?: boolean }) {
    return api.post<{ success: true; data: CmsPage }>("/admin/cms/pages", data);
  },

  updateCmsPage(id: string, data: Partial<CmsPage>) {
    return api.patch<{ success: true }>(`/admin/cms/pages/${id}`, data);
  },

  deleteCmsPage(id: string) {
    return api.delete<{ success: true }>(`/admin/cms/pages/${id}`);
  },
};

// --- Instructor & Course Admin (routes under /api/instructors and /api/courses) ---
export type InstructorApplication = {
  id: string;
  email: string;
  displayName: string | null;
  headline: string;
  status: string;
  appliedAt: string;
};

export type InstructorApplicationDetail = InstructorApplication & {
  bio: string;
  expertise: string;
  experienceYears: number;
  websiteUrl: string | null;
  linkedinUrl: string | null;
  rejectionReason: string | null;
};

export type CourseApplication = {
  id: string;
  title: string;
  description: string;
  instructorName: string | null;
  instructorEmail: string | null;
  status: string;
  submittedAt: string;
};

export type AdminLessonResource = { id: string; fileUrl: string; fileName: string; sortOrder?: number };
export type AdminQuizQuestion = { id: string; questionText: string; questionType: string; optionsJson: string; correctAnswer: string; sortOrder?: number };
export type AdminStructureQuiz = {
  id: string;
  sectionId: string;
  title: string;
  sortOrder: number;
  passingScore: number;
  questions?: AdminQuizQuestion[];
};
export type AdminStructureLesson = {
  id: string;
  title: string;
  description?: string | null;
  videoUrl?: string | null;
  isPreviewFree?: boolean;
  resources?: AdminLessonResource[];
};
export type AdminStructureItem = {
  section: { id: string; title: string };
  lessons: AdminStructureLesson[];
  quizzes?: AdminStructureQuiz[];
};

export type CourseApplicationDetail = CourseApplication & {
  thumbnailUrl: string | null;
  price: number;
  requirements: string | null;
  learningObjectives: string | null;
  targetAudience: string | null;
  rejectionReason: string | null;
  structure?: AdminStructureItem[];
  lastApprovedVersion?: {
    title: string;
    description: string;
    thumbnailUrl: string | null;
    price: number;
    requirements: string | null;
    learningObjectives: string | null;
    targetAudience: string | null;
    approvedAt: string;
    structure: CourseApplicationDetail["structure"];
  };
};

export const adminService = {
  listInstructorApplications(params?: { status?: string; search?: string }) {
    const q = new URLSearchParams();
    if (params?.status) q.set("status", params.status);
    if (params?.search) q.set("search", params.search);
    return api.get<{ success: true; data: { applications: InstructorApplication[] } }>(`/instructors/admin/applications?${q}`)
      .then((r) => (r as { data: { applications: InstructorApplication[] } }).data.applications);
  },

  getInstructorApplication(id: string) {
    return api.get<{ success: true; data: InstructorApplicationDetail }>(`/instructors/admin/applications/${id}`)
      .then((r) => (r as { data: InstructorApplicationDetail }).data);
  },

  approveInstructor(applicationId: string) {
    return api.post<{ success: true }>("/instructors/admin/approve", { applicationId });
  },

  rejectInstructor(applicationId: string, reason: string) {
    return api.post<{ success: true }>("/instructors/admin/reject", { applicationId, reason });
  },

  listCourseApplications(params?: { status?: string; search?: string }) {
    const q = new URLSearchParams();
    if (params?.status) q.set("status", params.status);
    if (params?.search) q.set("search", params.search ?? "");
    return api.get<{ success: true; data: { applications: CourseApplication[] } }>(`/courses/admin/applications?${q}`)
      .then((r) => (r as { data: { applications: CourseApplication[] } }).data.applications);
  },

  getCourseApplication(courseId: string) {
    return api.get<{ success: true; data: CourseApplicationDetail }>(`/courses/admin/applications/${courseId}`)
      .then((r) => (r as { data: CourseApplicationDetail }).data);
  },

  approveCourse(courseId: string) {
    return api.post<{ success: true }>("/courses/admin/approve", { courseId });
  },

  rejectCourse(courseId: string, reason: string) {
    return api.post<{ success: true }>("/courses/admin/reject", { courseId, reason });
  },
};
