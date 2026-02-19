import { api } from "./api";

export type ApiResponse<T> = {
  success: boolean;
  data: T;
};

export type RegisterInstructorInput = {
  email: string;
  password: string;
  displayName: string;
  headline: string;
  bio: string;
  expertise: string;
  experienceYears: number;
  websiteUrl?: string | null;
  phone?: string | null;
  linkedinUrl?: string | null;
  acceptTerms: boolean;
};

export const instructorService = {
  async register(data: RegisterInstructorInput) {
    const res = await api.post<ApiResponse<{ success: boolean; message: string }>>(
      "/instructors/register",
      data
    );
    return res.data;
  },
};
