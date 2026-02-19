import { createDb } from "../../db";
import { InstructorRepository } from "./repository";
import { AuthRepository } from "../auth/repository";
import { hashPassword, hashToken } from "../../lib/hash";
import { sendEmail, getVerificationEmailHtml } from "../../lib/email";
import {
  ConflictError,
  NotFoundError,
  ForbiddenError,
} from "../../shared/errors";
import type { RegisterInstructorInput } from "./schemas";

const VERIFICATION_EXP_HOURS = 24;

function generateSecureToken(): string {
  const array = new Uint8Array(32);
  crypto.getRandomValues(array);
  return Array.from(array, (b) => b.toString(16).padStart(2, "0")).join("");
}

export class InstructorService {
  constructor(
    private db: ReturnType<typeof createDb>,
    private resendKey: string,
    private appUrl: string
  ) {}

  private get instructorRepo() {
    return new InstructorRepository(this.db);
  }

  private get authRepo() {
    return new AuthRepository(this.db);
  }

  async registerInstructor(input: RegisterInstructorInput) {
    const existing = await this.authRepo.findUserByEmail(input.email);
    if (existing) {
      const existingApplication =
        await this.instructorRepo.findApplicationByUserId(existing.id);
      if (existingApplication?.status === "pending") {
        throw new ConflictError(
          "You already have a pending instructor application"
        );
      }
      throw new ConflictError("Email already registered");
    }

    const userId = crypto.randomUUID();
    const passwordHash = await hashPassword(input.password);

    await this.authRepo.createUser({
      id: userId,
      email: input.email,
      passwordHash,
      displayName: input.displayName,
      headline: input.headline,
      bio: input.bio,
      role: "instructor_pending",
    });

    const applicationId = crypto.randomUUID();
    await this.instructorRepo.createApplication({
      id: applicationId,
      userId,
      headline: input.headline,
      bio: input.bio,
      expertise: input.expertise,
      experienceYears: input.experienceYears,
      websiteUrl: input.websiteUrl ?? null,
      phone: input.phone ?? null,
      linkedinUrl: input.linkedinUrl ?? null,
    });

    const token = generateSecureToken();
    const tokenHash = hashToken(token);
    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + VERIFICATION_EXP_HOURS);

    await this.authRepo.createEmailVerificationToken({
      id: crypto.randomUUID(),
      userId,
      tokenHash,
      expiresAt,
    });

    await sendEmail(this.resendKey, {
      to: input.email,
      subject: "Verify your email - EduPlatform Instructor",
      html: getVerificationEmailHtml(this.appUrl, token),
    });

    return {
      success: true,
      message: "Application submitted. Verify your email. You will be notified once approved.",
    };
  }

  async approveInstructor(applicationId: string, adminUserId: string) {
    const result = await this.instructorRepo.approveApplication(
      applicationId,
      adminUserId
    );
    if (!result) {
      throw new NotFoundError("Pending application not found");
    }

    await this.authRepo.updateUser(result.userId, {
      role: "instructor",
    });

    return { success: true };
  }

  async rejectInstructor(
    applicationId: string,
    adminUserId: string,
    reason: string
  ) {
    const result = await this.instructorRepo.rejectApplication(
      applicationId,
      adminUserId,
      reason
    );
    if (!result) {
      throw new NotFoundError("Pending application not found");
    }

    await this.authRepo.updateUser(result.userId, {
      role: "student",
    });

    return { success: true };
  }

  async listPendingApplications() {
    return this.instructorRepo.listPendingApplications();
  }

  async listApplications(filters: { status?: "pending" | "approved" | "rejected"; search?: string } = {}) {
    return this.instructorRepo.listApplications(filters);
  }

  async getApplicationById(id: string) {
    const app = await this.instructorRepo.getApplicationWithUser(id);
    if (!app) {
      throw new NotFoundError("Application not found");
    }
    return app;
  }
}
