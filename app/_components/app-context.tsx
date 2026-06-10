"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type Theme = "default" | "black";
export type Language = "en" | "vi";
export type Level = "junior" | "mid" | "senior";

export type InterviewStatus = "ACTIVE" | "COMPLETED" | "CANCELLED";
export type InterviewType =
  | "TECHNICAL"
  | "BEHAVIORAL"
  | "SYSTEM_DESIGN"
  | "HR"
  | "MIXED";

export type Interview = {
  id: string;
  userId: string;
  categoryId: string | null;
  category: {
    id: string;
    name: string;
    slug: string;
    description: string | null;
  } | null;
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

const translations = {
  en: {
    appName: "Interviewly",
    newInterview: "New Interview",
    recent: "Recent",
    proPlan: "Pro plan",
    login: "Log in",
    logout: "Log out",
    settings: "Settings",
    years: "y",
    yearsExp: "yrs exp",
    junior: "Junior",
    mid: "Mid",
    senior: "Senior",
    startInterview: "Start interview",
    createInterviewTitle: "Create a new interview",
    createInterviewDesc:
      "Set up the role you want to practice. This only affects the simulation.",
    candidateName: "Your name",
    candidateNamePlaceholder: "e.g. Alex Morgan",
    jobPosition: "Interview position",
    jobPositionPlaceholder: "e.g. Frontend Developer",
    interviewTitle: "Interview title",
    interviewTitlePlaceholder: "e.g. Frontend Interview Round 1",
    yearsOfExperience: "Years of experience",
    seniority: "Applying as",
    category: "Industry category",
    interviewType: "Interview type",
    cancel: "Cancel",
    settingsTitle: "Settings",
    settingsDesc: "Customize how the app looks and the interface language.",
    appearance: "Appearance",
    appearanceDesc: "Switch between the default light theme and a black theme.",
    themeDefault: "Default",
    themeBlack: "Black",
    pageLanguage: "Page language",
    pageLanguageDesc:
      "Changes the interface language only — your interview language and AI responses stay the same.",
    done: "Done",
    welcomeBack: "Welcome back",
    createAccount: "Create your account",
    signInDesc: "Log in to continue your interview practice.",
    signUpDesc: "Sign up to save your interview history and feedback.",
    email: "Email",
    password: "Password",
    fullName: "Full name",
    signIn: "Sign in",
    signUp: "Sign up",
    continueWithGoogle: "Continue with Google",
    or: "or",
    tabLogin: "Log in",
    tabRegister: "Register",
    aiOnline: "AI Interviewer Online",
    interviewWord: "Interview",
    composerPlaceholder: "Type your answer…",
    composerHint: "Press Enter to send · Shift + Enter for newline",
    retry: "Retry",
    emptyTitle: "No interview selected",
    emptyDesc: "Create a new interview to get started.",
    jobPositionHint:
      "Works for any field — nursing, marketing, sales, design, finance, and more.",
    loading: "Loading…",
    noExperience: "No experience",
    lessThan1Year: "Less than 1 year",
    moreThan1Year: "1+ years",
    moreThan2Years: "2+ years",
    moreThan3Years: "3+ years",
    moreThan4Years: "4+ years",
    moreThan5Years: "5+ years",
    moreThan6Years: "6+ years",
  },
  vi: {
    appName: "Interviewly",
    newInterview: "Phỏng vấn mới",
    recent: "Gần đây",
    proPlan: "Gói Pro",
    login: "Đăng nhập",
    logout: "Đăng xuất",
    settings: "Cài đặt",
    years: "n",
    yearsExp: "năm KN",
    junior: "Junior",
    mid: "Mid",
    senior: "Senior",
    startInterview: "Bắt đầu phỏng vấn",
    createInterviewTitle: "Tạo buổi phỏng vấn mới",
    createInterviewDesc:
      "Thiết lập vị trí bạn muốn luyện tập. Thông tin này chỉ dùng cho buổi mô phỏng.",
    candidateName: "Tên của bạn",
    candidateNamePlaceholder: "vd: Alex Morgan",
    jobPosition: "Vị trí phỏng vấn",
    jobPositionPlaceholder: "vd: Lập trình viên Frontend",
    interviewTitle: "Tiêu đề buổi phỏng vấn",
    interviewTitlePlaceholder: "vd: Phỏng vấn Frontend Vòng 1",
    yearsOfExperience: "Số năm kinh nghiệm",
    seniority: "Ứng tuyển cấp độ",
    category: "Ngành nghề",
    interviewType: "Loại phỏng vấn",
    cancel: "Hủy",
    settingsTitle: "Cài đặt",
    settingsDesc: "Tùy chỉnh giao diện và ngôn ngữ của ứng dụng.",
    appearance: "Giao diện",
    appearanceDesc: "Chuyển giữa giao diện sáng mặc định và giao diện đen.",
    themeDefault: "Mặc định",
    themeBlack: "Đen",
    pageLanguage: "Ngôn ngữ trang",
    pageLanguageDesc:
      "Chỉ thay đổi ngôn ngữ giao diện — ngôn ngữ phỏng vấn và phản hồi của AI không đổi.",
    done: "Xong",
    welcomeBack: "Chào mừng trở lại",
    createAccount: "Tạo tài khoản",
    signInDesc: "Đăng nhập để tiếp tục luyện phỏng vấn.",
    signUpDesc: "Đăng ký để lưu lịch sử phỏng vấn và đánh giá của bạn.",
    email: "Email",
    password: "Mật khẩu",
    fullName: "Họ và tên",
    signIn: "Đăng nhập",
    signUp: "Đăng ký",
    continueWithGoogle: "Tiếp tục với Google",
    or: "hoặc",
    tabLogin: "Đăng nhập",
    tabRegister: "Đăng ký",
    aiOnline: "AI phỏng vấn đang trực tuyến",
    interviewWord: "Phỏng vấn",
    composerPlaceholder: "Nhập câu trả lời của bạn…",
    composerHint: "Nhấn Enter để gửi · Shift + Enter để xuống dòng",
    retry: "Thử lại",
    emptyTitle: "Chưa chọn buổi phỏng vấn",
    emptyDesc: "Tạo buổi phỏng vấn mới để bắt đầu.",
    jobPositionHint:
      "Áp dụng cho mọi ngành — điều dưỡng, marketing, bán hàng, thiết kế, tài chính, và hơn thế nữa.",
    loading: "Đang tải…",
    noExperience: "Chưa có kinh nghiệm",
    lessThan1Year: "Dưới 1 năm",
    moreThan1Year: "Trên 1 năm",
    moreThan2Years: "Trên 2 năm",
    moreThan3Years: "Trên 3 năm",
    moreThan4Years: "Trên 4 năm",
    moreThan5Years: "Trên 5 năm",
    moreThan6Years: "Trên 6 năm",
  },
} as const;

export type TranslationKey = keyof (typeof translations)["en"];

type AppContextValue = {
  theme: Theme;
  setTheme: (t: Theme) => void;
  language: Language;
  setLanguage: (l: Language) => void;
  t: (key: TranslationKey) => string;
  interviews: Interview[];
  setInterviews: (interviews: Interview[]) => void;
  addInterview: (interview: Interview) => void;
  activeId: string;
  setActiveId: (id: string) => void;
};

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>("default");
  const [language, setLanguage] = useState<Language>("en");
  const [interviews, setInterviews] = useState<Interview[]>([]);
  const [activeId, setActiveId] = useState<string>("");

  useEffect(() => {
    const root = document.documentElement;
    if (theme === "black") root.classList.add("dark");
    else root.classList.remove("dark");
  }, [theme]);

  const value = useMemo<AppContextValue>(
    () => ({
      theme,
      setTheme,
      language,
      setLanguage,
      t: (key) => translations[language][key],
      interviews,
      setInterviews,
      addInterview: (interview) => {
        setInterviews((prev) => [interview, ...prev]);
        setActiveId(interview.id);
      },
      activeId,
      setActiveId,
    }),
    [theme, language, interviews, activeId],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
