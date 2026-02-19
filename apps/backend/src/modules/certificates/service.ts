import { createId } from "../../db/schema/common";
import { CertificatesRepository } from "./repository";
import { NotFoundError, ConflictError } from "../../shared/errors";
import type { Env } from "../../config";

function generateCertificateNumber(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let result = "CERT-";
  for (let i = 0; i < 12; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

export class CertificatesService {
  constructor(
    private repo: CertificatesRepository,
    private env: Env
  ) {}

  async getOrCreate(enrollmentId: string, userId: string) {
    const existing = await this.repo.findByEnrollment(enrollmentId);
    if (existing) {
      return this.repo.findByNumber(existing.certificateNumber);
    }

    const hasCompletion = await this.repo.hasCompletion(enrollmentId);
    if (!hasCompletion) {
      throw new ConflictError("Course not completed yet");
    }

    const enrollmentData = await this.repo.getEnrollmentData(enrollmentId, userId);
    if (!enrollmentData) throw new NotFoundError("Enrollment", enrollmentId);

    const certificateNumber = generateCertificateNumber();
    const id = createId();
    await this.repo.create({
      id,
      enrollmentId,
      userId: enrollmentData.userId,
      courseId: enrollmentData.courseId,
      certificateNumber,
    });

    return this.repo.findByNumber(certificateNumber);
  }

  async validate(certificateNumber: string) {
    const cert = await this.repo.findByNumber(certificateNumber);
    if (!cert) return null;
    return {
      valid: true,
      certificateNumber: cert.certificateNumber,
      userName: cert.userName,
      courseTitle: cert.courseTitle,
      issuedAt: cert.issuedAt,
    };
  }
}
