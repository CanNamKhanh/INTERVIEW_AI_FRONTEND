"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { useApp, type InterviewType } from "../app-context";
import { useAuth } from "@/contexts/auth.context";
import {
  createInterviewAction,
  getCategoriesAction,
} from "@/actions/interview.action";
import type { IndustryCategory, Interview } from "@/types/index.type";

const FALLBACK_CATEGORIES: IndustryCategory[] = [
  {
    id: "e01cab9d-b7fc-425d-aafb-341276156bde",
    name: "Information Technology & Software",
    slug: "information-technology-software",
    description:
      "Simulate interviews for Fullstack, Frontend, Backend, Mobile Developer, DevOps, and AI/Data Engineer positions.",
  },
  {
    id: "cf52b8bf-c966-455c-8847-b7285e5b4240",
    name: "Business & Entrepreneurship",
    slug: "business-entrepreneurship",
    description:
      "Interview for Business Administration, Business Development, Account Executive, and Project Setup roles.",
  },
  {
    id: "b0f47a56-710a-4481-9d32-16af9ac5518d",
    name: "Electrical & Electronics Engineering",
    slug: "electrical-electronics-engineering",
    description:
      "IC design, embedded systems, industrial electrical engineering, automation, and signal processing.",
  },
  {
    id: "11ba3f0f-114d-4b36-bb01-bee42d57bbf9",
    name: "Marketing & Communications",
    slug: "marketing-communications",
    description:
      "Challenge skills in Content Strategy, SEO, Digital Marketing, Brand Management, and Content Creation.",
  },
  {
    id: "53f2c276-6820-448a-bc01-19c8e5499e76",
    name: "Finance & Accounting",
    slug: "finance-accounting",
    description:
      "Simulate corporate financial analysis, auditing, general accounting, and risk management interviews.",
  },
  {
    id: "456f23c8-de16-404d-aec3-decff8710039",
    name: "Human Resource Management",
    slug: "human-resource-management",
    description:
      "Roles including HR Generalist, Talent Acquisition, C&B (Compensation & Benefits), and Internal Training & Development.",
  },
  {
    id: "651287f2-75d2-416f-bbe8-4c5f4015612f",
    name: "Graphic Design & UI/UX",
    slug: "graphic-design-ui-ux",
    description:
      "Evaluate aesthetic thinking, Design System workflows, User Experience design for Web/App, and Product Design.",
  },
  {
    id: "ea5b9687-7de3-408f-b50a-3188cc57e667",
    name: "Logistics & Supply Chain Management",
    slug: "logistics-supply-chain-management",
    description:
      "In-depth interviews on transportation coordination, warehouse management, procurement, and logistics cost optimization.",
  },
  {
    id: "f2e67e4c-5819-4bd8-b7ea-7f4c64f183e0",
    name: "Healthcare & Medical Services",
    slug: "healthcare-medical-services",
    description:
      "Simulate medical scenarios, health consulting, pharmacist duties, and medical equipment management.",
  },
  {
    id: "bb729f1d-4ee7-4fb3-b991-0674c988408d",
    name: "Languages & Translation",
    slug: "languages-translation",
    description:
      "Test pedagogical capacity, translation/interpretation for English, Chinese, Japanese, Korean, and international communication skills.",
  },
];

type ExperienceOption = { label: ExperienceKey; value: number };

type ExperienceKey =
  | "noExperience"
  | "lessThan1Year"
  | "moreThan1Year"
  | "moreThan2Years"
  | "moreThan3Years"
  | "moreThan4Years"
  | "moreThan5Years"
  | "moreThan6Years";

const EXPERIENCE_OPTIONS: ExperienceOption[] = [
  { label: "noExperience", value: 0 },
  { label: "lessThan1Year", value: 0 },
  { label: "moreThan1Year", value: 1 },
  { label: "moreThan2Years", value: 2 },
  { label: "moreThan3Years", value: 3 },
  { label: "moreThan4Years", value: 4 },
  { label: "moreThan5Years", value: 5 },
  { label: "moreThan6Years", value: 6 },
];

const INTERVIEW_TYPES: { value: InterviewType; label: string }[] = [
  { value: "TECHNICAL", label: "Technical" },
  { value: "BEHAVIORAL", label: "Behavioral" },
  { value: "SYSTEM_DESIGN", label: "System Design" },
  { value: "HR", label: "HR" },
  { value: "MIXED", label: "Mixed" },
];

export function NewInterviewDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { t, addInterview } = useApp();
  const { user } = useAuth();

  const [categories, setCategories] = useState<IndustryCategory[]>([]);
  const [title, setTitle] = useState("");
  const [position, setPosition] = useState("");
  const [level, setLevel] = useState("");
  const [selectedCategory, setSelectedCategory] =
    useState<IndustryCategory | null>(null);
  const [experienceIndex, setExperienceIndex] = useState<number>(0);
  const [interviewType, setInterviewType] =
    useState<InterviewType>("TECHNICAL");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open) return;
    getCategoriesAction()
      .then((result) => {
        if (result.success && result.data.length > 0) {
          setCategories(result.data);
        } else {
          setCategories(FALLBACK_CATEGORIES);
        }
      })
      .catch(() => setCategories(FALLBACK_CATEGORIES));
  }, [open]);

  const reset = () => {
    setTitle("");
    setPosition("");
    setLevel("");
    setSelectedCategory(null);
    setExperienceIndex(0);
    setInterviewType("TECHNICAL");
    setError(null);
  };

  const submit = async () => {
    if (!title.trim() || !position.trim() || !level.trim() || !selectedCategory)
      return;
    if (!user) {
      setError("You must be logged in to create an interview.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const result = await createInterviewAction({
        title: title.trim(),
        position: position.trim(),
        level: level.trim(),
        category: selectedCategory.name,
        yearsOfExperience: EXPERIENCE_OPTIONS[experienceIndex].value,
        type: interviewType,
      });

      if (!result.success) {
        setError(result.message);
        return;
      }

      addInterview(
        (result.data as unknown as { interview: Interview }).interview,
      );
      reset();
      onOpenChange(false);
    } catch {
      toast.error("Something went wrong. Please try again.");
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const canSubmit =
    title.trim() !== "" &&
    position.trim() !== "" &&
    level.trim() !== "" &&
    selectedCategory !== null &&
    !loading;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto scrollbar-none [&::-webkit-scrollbar]:hidden">
        <DialogHeader>
          <DialogTitle className="text-3xl font-bold">
            {t("createInterviewTitle")}
          </DialogTitle>
          <DialogDescription className="text-xs">
            {t("createInterviewDesc")}
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-5 py-1">
          {/* Category */}
          <div className="space-y-1.5">
            <Label className="mb-3!">{t("category")}</Label>
            <div className="grid grid-cols-1 gap-1.5 max-h-44 overflow-y-auto pr-1">
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={cn(
                    "rounded-lg border px-3 cursor-pointer py-2 text-left text-sm font-medium transition-colors",
                    selectedCategory?.id === cat.id
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-border text-muted-foreground hover:bg-accent",
                  )}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          </div>

          {/* Interview Type */}
          <div className="space-y-1.5">
            <Label className="mb-3">{t("interviewType")}</Label>
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
              {INTERVIEW_TYPES.map((type) => (
                <button
                  key={type.value}
                  type="button"
                  onClick={() => setInterviewType(type.value)}
                  className={cn(
                    "rounded-lg border cursor-pointer px-2 py-2 text-center text-sm font-medium transition-colors",
                    interviewType === type.value
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-border text-muted-foreground hover:bg-accent",
                  )}
                >
                  {type.label}
                </button>
              ))}
            </div>
          </div>

          {/* Title */}
          <div className="space-y-1.5">
            <Label htmlFor="ni-title" className="mb-3">
              {t("interviewTitle")}
            </Label>
            <Input
              id="ni-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={t("interviewTitlePlaceholder")}
            />
          </div>

          {/* Position */}
          <div className="space-y-1.5">
            <Label className="mb-3" htmlFor="ni-position">
              {t("jobPosition")}
            </Label>
            <Input
              id="ni-position"
              value={position}
              onChange={(e) => setPosition(e.target.value)}
              placeholder={t("jobPositionPlaceholder")}
            />
            <p className="text-xs text-muted-foreground">
              {t("jobPositionHint")}
            </p>
          </div>

          {/* Level */}
          <div className="space-y-1.5">
            <Label htmlFor="ni-level" className="mb-3">
              {t("seniority")}
            </Label>
            <Input
              id="ni-level"
              value={level}
              onChange={(e) => setLevel(e.target.value)}
              placeholder="e.g. Junior, Mid, Senior, Lead"
            />
          </div>

          {/* Years of Experience */}
          <div className="space-y-1.5">
            <Label className="mb-3">{t("yearsOfExperience")}</Label>
            <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
              {EXPERIENCE_OPTIONS.map((opt, index) => (
                <button
                  key={opt.label}
                  type="button"
                  onClick={() => setExperienceIndex(index)}
                  className={cn(
                    "rounded-lg cursor-pointer border px-2 py-2 text-center text-sm font-medium transition-colors",
                    experienceIndex === index
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-border text-muted-foreground hover:bg-accent",
                  )}
                >
                  {t(opt.label)}
                </button>
              ))}
            </div>
          </div>

          {error && <p className="text-sm text-destructive">{error}</p>}
        </div>
        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => {
              reset();
              onOpenChange(false);
            }}
            className="py-4! px-4! cursor-pointer"
          >
            {t("cancel")}
          </Button>
          <Button
            className="py-4! cursor-pointer px-4!"
            onClick={submit}
            disabled={!canSubmit}
          >
            {loading ? t("loading") : t("startInterview")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
