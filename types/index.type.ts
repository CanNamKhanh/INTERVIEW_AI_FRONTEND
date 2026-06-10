export type ApiResponse<T = undefined> = T extends undefined
  ? { success: boolean; message: string }
  : { success: boolean; message: string; data: T };

export type User = {
  id: string;
  name: string;
  email: string;
  createdAt: string;
  updatedAt: string;
};

export type InterviewStatus = "ACTIVE" | "COMPLETED" | "CANCELLED";
export type InterviewType =
  | "TECHNICAL"
  | "BEHAVIORAL"
  | "SYSTEM_DESIGN"
  | "HR"
  | "MIXED";
export type MessageRole = "USER" | "ASSISTANT" | "SYSTEM";

export type IndustryCategory = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
};

export type Interview = {
  id: string;
  userId: string;
  categoryId: string | null;
  category: IndustryCategory | null;
  title: string;
  position: string;
  level: string;
  yearsOfExperience: number | null;
  type: InterviewType;
  language: string;
  targetDuration: number | null;
  questionCount: number | null;
  status: InterviewStatus;
  createdAt: string;
  updatedAt: string;
};

export type Message = {
  id: string;
  interviewId: string;
  role: MessageRole;
  content: string;
  createdAt: string;
};

export type Feedback = {
  id: string;
  interviewId: string;
  overallScore: number | null;
  strengths: string | null;
  weaknesses: string | null;
  summary: string | null;
  createdAt: string;
};

export type LoginResponse = {
  success: boolean;
  message: string;
  data: {
    accessToken: string;
    refreshToken: string;
    user: User;
  };
};

export type RegisterResponse = {
  success: boolean;
  message: string;
};

export type RefreshTokenResponse = {
  success: boolean;
  message: string;
  data: {
    accessToken: string;
    refreshToken: string;
  };
};
