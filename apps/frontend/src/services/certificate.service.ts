import { api } from "./api";

export type CertificateData = {
  id: string;
  certificateNumber: string;
  userName: string | null;
  courseTitle: string | null;
  issuedAt: string;
};

export const certificateService = {
  async getCertificate(enrollmentId: string): Promise<CertificateData | null> {
    const res = await api.get<{ success: boolean; data: CertificateData }>(
      `/certificates/enrollments/${enrollmentId}/certificate`
    );
    return res.data ?? null;
  },

  async validate(certificateNumber: string): Promise<{
    valid: boolean;
    certificateNumber?: string;
    userName?: string | null;
    courseTitle?: string | null;
    issuedAt?: string;
  } | null> {
    const res = await api.get<{ success: boolean; data: { valid: boolean } & CertificateData }>(
      `/certificates/validate/${encodeURIComponent(certificateNumber)}`
    );
    return res.data ?? null;
  },
};
