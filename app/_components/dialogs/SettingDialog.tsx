"use client";

import { Moon, Sun, Check, LogOut } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { type Language, type Theme, useApp } from "../app-context";

const languages: { value: Language; label: string }[] = [
  { value: "en", label: "English" },
  { value: "vi", label: "Tiếng Việt" },
];

export function SettingsDialog({
  open,
  onOpenChange,
  onLogout,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onLogout?: () => void;
}) {
  const { t, theme, setTheme, language, setLanguage } = useApp();

  const themeOption = (value: Theme, label: string, Icon: typeof Sun) => (
    <button
      type="button"
      onClick={() => setTheme(value)}
      className={cn(
        "flex flex-1 flex-col cursor-pointer items-center gap-2 rounded-xl border px-4 py-4 transition-colors",
        theme === value
          ? "border-primary bg-primary/10 text-primary"
          : "border-border text-muted-foreground hover:bg-accent",
      )}
    >
      <Icon className="h-5 w-5" />
      <span className="text-sm font-medium">{label}</span>
    </button>
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-3xl font-bold">
            {t("settingsTitle")}
          </DialogTitle>
          <DialogDescription className="text-xs">
            {t("settingsDesc")}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-1">
          {/* Appearance */}
          <div className="space-y-2">
            <div>
              <h3 className="text-sm font-semibold text-foreground">
                {t("appearance")}
              </h3>
              <p className="text-xs text-muted-foreground">
                {t("appearanceDesc")}
              </p>
            </div>
            <div className="flex gap-3">
              {themeOption("default", t("themeDefault"), Sun)}
              {themeOption("black", t("themeBlack"), Moon)}
            </div>
          </div>

          {/* Language */}
          <div className="space-y-2">
            <div>
              <h3 className="text-sm font-semibold text-foreground">
                {t("pageLanguage")}
              </h3>
              <p className="text-xs text-muted-foreground">
                {t("pageLanguageDesc")}
              </p>
            </div>
            <div className="flex flex-col gap-1.5">
              {languages.map((lng) => (
                <button
                  key={lng.value}
                  type="button"
                  onClick={() => setLanguage(lng.value)}
                  className={cn(
                    "flex items-center cursor-pointer justify-between rounded-lg border px-3 py-2.5 text-sm transition-colors",
                    language === lng.value
                      ? "border-primary bg-primary/5 text-foreground"
                      : "border-border text-muted-foreground hover:bg-accent",
                  )}
                >
                  <span className="font-medium">{lng.label}</span>
                  {language === lng.value && (
                    <Check className="h-4 w-4 text-primary" />
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Logout */}
          {onLogout && (
            <div className="space-y-2">
              <button
                type="button"
                onClick={onLogout}
                className="flex w-full cursor-pointer items-center gap-2 rounded-lg border border-destructive/30 px-3 py-2.5 text-sm font-medium text-destructive transition-colors hover:bg-destructive/5"
              >
                <LogOut className="h-4 w-4" />
                {t("logout")}
              </button>
            </div>
          )}
        </div>

        <Button
          className="w-full py-5! cursor-pointer"
          onClick={() => onOpenChange(false)}
        >
          {t("done")}
        </Button>
      </DialogContent>
    </Dialog>
  );
}
