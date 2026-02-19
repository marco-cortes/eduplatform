import { eq, and } from "drizzle-orm";
import type { DrizzleDB } from "../../db";
import {
  certificates,
  courseCompletions,
  enrollments,
  courses,
  courseApprovedSnapshots,
  users,
  userProfiles,
} from "../../db/schema";

export class CertificatesRepository {
  constructor(private db: DrizzleDB) {}

  async findByEnrollment(enrollmentId: string) {
    const [row] = await this.db
      .select()
      .from(certificates)
      .where(eq(certificates.enrollmentId, enrollmentId))
      .limit(1);
    return row ?? null;
  }

  async findByNumber(certificateNumber: string) {
    const [row] = await this.db
      .select({
        id: certificates.id,
        certificateNumber: certificates.certificateNumber,
        userId: certificates.userId,
        courseId: certificates.courseId,
        issuedAt: certificates.issuedAt,
        userName: userProfiles.displayName,
        courseTitle: courseApprovedSnapshots.title,
      })
      .from(certificates)
      .innerJoin(courses, eq(certificates.courseId, courses.id))
      .innerJoin(
        courseApprovedSnapshots,
        eq(courses.id, courseApprovedSnapshots.courseId)
      )
      .innerJoin(users, eq(certificates.userId, users.id))
      .leftJoin(userProfiles, eq(users.id, userProfiles.userId))
      .where(eq(certificates.certificateNumber, certificateNumber))
      .limit(1);
    return row ?? null;
  }

  async create(data: {
    id: string;
    enrollmentId: string;
    userId: string;
    courseId: string;
    certificateNumber: string;
  }) {
    await this.db.insert(certificates).values(data);
  }

  async hasCompletion(enrollmentId: string): Promise<boolean> {
    const [row] = await this.db
      .select({ id: courseCompletions.id })
      .from(courseCompletions)
      .where(eq(courseCompletions.enrollmentId, enrollmentId))
      .limit(1);
    return !!row;
  }

  async getEnrollmentData(enrollmentId: string, userId: string) {
    const [row] = await this.db
      .select({ userId: enrollments.userId, courseId: enrollments.courseId })
      .from(enrollments)
      .where(and(eq(enrollments.id, enrollmentId), eq(enrollments.userId, userId)))
      .limit(1);
    return row ?? null;
  }
}
