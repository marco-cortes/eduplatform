import { describe, it, expect } from "vitest";
import {
  instructorAnalyticsQuerySchema,
  instructorAnalyticsCourseIdSchema,
} from "./schemas";

describe("instructorAnalyticsQuerySchema", () => {
  it("accepts valid query with defaults", () => {
    const result = instructorAnalyticsQuerySchema.safeParse({});
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.months).toBe(6);
      expect(result.data.groupBy).toBe("month");
    }
  });

  it("accepts valid period and months", () => {
    const result = instructorAnalyticsQuerySchema.safeParse({
      periodStart: "2024-01-01",
      periodEnd: "2024-12-31T23:59:59.999Z",
      months: 12,
    });
    expect(result.success).toBe(true);
  });

  it("rejects invalid date format", () => {
    const result = instructorAnalyticsQuerySchema.safeParse({
      periodStart: "invalid-date",
    });
    expect(result.success).toBe(false);
  });

  it("rejects months out of range", () => {
    const result = instructorAnalyticsQuerySchema.safeParse({ months: 50 });
    expect(result.success).toBe(false);
  });
});

describe("instructorAnalyticsCourseIdSchema", () => {
  it("accepts valid courseId", () => {
    const result = instructorAnalyticsCourseIdSchema.safeParse({
      courseId: "course-123",
    });
    expect(result.success).toBe(true);
  });

  it("rejects empty courseId", () => {
    const result = instructorAnalyticsCourseIdSchema.safeParse({
      courseId: "",
    });
    expect(result.success).toBe(false);
  });
});
