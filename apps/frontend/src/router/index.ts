import { createRouter, createWebHistory } from "vue-router";
import { useAuthStore } from "@/stores/auth";

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: "/",
      component: () => import("@/layouts/MainLayout.vue"),
      children: [
        {
          path: "",
          name: "home",
          component: () => import("@/pages/student/HomePageWithDiscovery.vue"),
        },
        {
          path: "courses",
          component: () => import("@/components/layout/RouterViewSlot.vue"),
          children: [
            { path: "", name: "courses", component: () => import("@/pages/student/CoursesBrowsePage.vue") },
            { path: ":courseId", name: "course-detail", component: () => import("@/pages/student/CourseDetailPage.vue") },
          ],
        },
        {
          path: "instructors",
          component: () => import("@/components/layout/RouterViewSlot.vue"),
          children: [
            { path: ":instructorId", name: "instructor-profile", component: () => import("@/pages/student/InstructorProfilePage.vue") },
          ],
        },
        {
          path: "account",
          component: () => import("@/components/layout/RouterViewSlot.vue"),
          meta: { requiresAuth: true },
          children: [
            { path: "", name: "account", component: () => import("@/pages/account/AccountPage.vue") },
            { path: "my-courses", name: "my-courses", component: () => import("@/pages/student/MyCoursesPage.vue"), meta: { fullWidth: true } },
            { path: "my-courses/:enrollmentId", name: "purchased-course", component: () => import("@/pages/student/CoursePlayerPage.vue"), meta: { fullWidth: true } },
            { path: "my-courses/:enrollmentId/certificate", name: "certificate", component: () => import("@/pages/account/CertificatePage.vue") },
            { path: "billing", name: "billing", component: () => import("@/pages/account/BillingPage.vue") },
            { path: "notifications", name: "notifications", component: () => import("@/pages/account/NotificationsPage.vue") },
          ],
        },
        {
          path: "certificates/validate",
          component: () => import("@/components/layout/RouterViewSlot.vue"),
          children: [
            { path: "", name: "certificate-validate-page", component: () => import("@/pages/student/CertificateValidatePage.vue") },
          ],
        },
        {
          path: "checkout",
          component: () => import("@/components/layout/RouterViewSlot.vue"),
          children: [
            { path: "success", name: "checkout-success", component: () => import("@/pages/student/CheckoutSuccessPage.vue"), meta: { requiresAuth: true } },
          ],
        },
        {
          path: "instructor",
          component: () => import("@/components/layout/RouterViewSlot.vue"),
          meta: { requiresAuth: true, requiresInstructor: true },
          children: [
            { path: "", name: "instructor-courses", component: () => import("@/pages/instructor/MyCoursesPage.vue") },
            { path: "analytics", name: "instructor-analytics", component: () => import("@/pages/instructor/InstructorAnalyticsPage.vue") },
            { path: "courses/new", name: "instructor-add-course", component: () => import("@/pages/instructor/AddCoursePage.vue") },
            { path: "courses/:courseId/edit", name: "instructor-edit-course", component: () => import("@/pages/instructor/EditCoursePage.vue") },
          ],
        },
        {
          path: "admin",
          component: () => import("@/components/layout/RouterViewSlot.vue"),
          meta: { requiresAuth: true, requiresAdmin: true },
          children: [
            { path: "", name: "admin-dashboard", component: () => import("@/pages/admin/AdminDashboardPage.vue") },
            { path: "users", name: "admin-users", component: () => import("@/pages/admin/AdminUsersPage.vue") },
            { path: "instructors", name: "admin-instructors", component: () => import("@/pages/admin/AdminInstructorsPage.vue") },
            { path: "courses", name: "admin-courses", component: () => import("@/pages/admin/AdminCoursesPage.vue") },
            { path: "courses/:courseId", name: "admin-course-detail", component: () => import("@/pages/admin/AdminCourseDetailPage.vue") },
            { path: "categories", name: "admin-categories", component: () => import("@/pages/admin/AdminCategoriesPage.vue") },
            { path: "coupons", name: "admin-coupons", component: () => import("@/pages/admin/AdminCouponsPage.vue") },
            { path: "banners", name: "admin-banners", component: () => import("@/pages/admin/AdminBannersPage.vue") },
            { path: "cms", name: "admin-cms", component: () => import("@/pages/admin/AdminCmsPage.vue") },
          ],
        },
      ],
    },
    {
      path: "/auth",
      component: () => import("@/layouts/AuthLayout.vue"),
      children: [
        { path: "login", name: "login", component: () => import("@/pages/auth/LoginPage.vue") },
        { path: "register", name: "register", component: () => import("@/pages/auth/RegisterPage.vue") },
        { path: "forgot-password", name: "forgot-password", component: () => import("@/pages/auth/ForgotPasswordPage.vue") },
        { path: "reset-password", name: "reset-password", component: () => import("@/pages/auth/ResetPasswordPage.vue") },
        { path: "verify-email", name: "verify-email", component: () => import("@/pages/auth/VerifyEmailPage.vue") },
        { path: "register-instructor", name: "register-instructor", component: () => import("@/pages/auth/RegisterInstructorPage.vue") },
        { path: "instructor-pending", name: "instructor-pending", component: () => import("@/pages/auth/InstructorPendingPage.vue") },
        { path: "oauth/callback", name: "oauth-callback", component: () => import("@/pages/auth/OAuthCallbackPage.vue") },
      ],
    },
    {
      path: "/p/:slug(.*)",
      name: "cms-page",
      component: () => import("@/pages/student/CmsPublicPage.vue"),
      props: (route) => ({ slug: (route.params.slug as string) || "" }),
    },
  ],
});

router.beforeEach(async (to, _from, next) => {
  const authStore = useAuthStore();
  if (!authStore.initialized) {
    await authStore.initialize();
  }

  if (to.meta.requiresAuth && !authStore.isAuthenticated) {
    next({ name: "login", query: { redirect: to.fullPath } });
    return;
  }

  if (to.meta.requiresAdmin && authStore.user?.role !== "admin") {
    next({ path: "/" });
    return;
  }

  if (to.meta.requiresInstructor) {
    const role = authStore.user?.role;
    if (role !== "instructor" && role !== "admin") {
      next({ path: "/" });
      return;
    }
  }

  next();
});

export default router;
