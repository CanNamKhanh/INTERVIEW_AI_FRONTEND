"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Plus, MessageSquare, Settings, LogIn, Ellipsis } from "lucide-react";
import { cn } from "@/lib/utils";
import { useApp } from "./app-context";
import { NewInterviewDialog } from "./dialogs/NewInterviewDialog";
import { AuthDialog } from "./dialogs/AuthDialog";
import { SettingsDialog } from "./dialogs/SettingDialog";
import {
  deleteInterviewAction,
  getAllInterviewsAction,
} from "@/actions/interview.action";
import { logoutAction } from "@/actions/auth.action";
import { useAuth } from "@/contexts/auth.context";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import Image from "next/image";

export function InterviewSidebar() {
  const { t, interviews, setInterviews, activeId, setActiveId } = useApp();
  const { user, isAuthenticated, isLoading, clearAuth, accessToken } =
    useAuth();

  const [newOpen, setNewOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);

  const initials = user
    ? user.name
        .split(" ")
        .map((w) => w[0])
        .slice(0, 2)
        .join("")
        .toUpperCase()
    : "";

  useEffect(() => {
    if (!isAuthenticated || !accessToken) {
      setInterviews([]);
      return;
    }

    getAllInterviewsAction(accessToken)
      .then((result) => {
        if (result.success) {
          setInterviews(result.data);
          if (result.data.length > 0) {
            setActiveId(result.data[0].id);
          }
        }
      })
      .catch(() => {});
    // Chỉ fetch lại khi auth state thay đổi, không fetch lại khi activeId thay đổi
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated, accessToken]);

  const handleLogout = async () => {
    await logoutAction();
    clearAuth();
    setSettingsOpen(false);
  };

  return (
    <>
      <aside className="hidden md:flex h-screen w-72 shrink-0 flex-col border-r border-sidebar-border bg-sidebar">
        {/* Logo */}
        <div className="flex items-center gap-2 px-5 py-5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Image
              src={"/ai-interview.png"}
              alt="logo"
              className=""
              width={250}
              height={250}
            />
          </div>
          <span className="font-semibold tracking-tight text-sidebar-foreground">
            InterBuddy
          </span>
        </div>

        {/* New Interview */}
        <div className="px-3">
          <button
            onClick={() => {
              if (!isAuthenticated) {
                setAuthOpen(true);
                return;
              }
              setNewOpen(true);
            }}
            className={cn(
              "flex w-full items-center justify-center gap-2 cursor-pointer rounded-xl border border-sidebar-border bg-background px-3 py-2.5",
              "text-sm font-medium text-sidebar-foreground transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
            )}
          >
            <Plus className="h-4 w-4" />
            {t("newInterview")}
          </button>
        </div>

        {/* History */}
        <div className="mt-6 flex-1 overflow-y-auto scrollbar-thin px-3">
          <div className="px-2 pb-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">
            {t("recent")}
          </div>
          <nav className="flex flex-col gap-0.5">
            {interviews.map((it) => {
              const isActive = it.id === activeId;
              return (
                <div
                  key={it.id}
                  onClick={() => setActiveId(it.id)}
                  className={cn(
                    "group flex items-start cursor-pointer gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm transition-colors",
                    isActive
                      ? "bg-sidebar-accent text-sidebar-accent-foreground"
                      : "text-sidebar-foreground hover:bg-sidebar-accent/60",
                  )}
                >
                  <MessageSquare
                    className={cn(
                      "mt-1 h-4 w-4 shrink-0",
                      isActive ? "text-primary" : "text-muted-foreground",
                    )}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-medium">
                      {it.title}
                    </div>
                    <div className="truncate text-xs text-muted-foreground">
                      {it.position} · {it.level}
                    </div>
                    <div className="truncate text-[11px] text-muted-foreground/70">
                      {new Date(it.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger className="w-10 h-10 my-auto cursor-pointer items-center justify-center rounded-full bg-white/50 shadow-2xs hidden group-hover:flex data-[state=open]:flex">
                      <Ellipsis />
                    </DropdownMenuTrigger>

                    <DropdownMenuContent align="end" sideOffset={5}>
                      <DropdownMenuItem
                        onClick={async (e) => {
                          e.stopPropagation();

                          try {
                            const result = await deleteInterviewAction({
                              interviewId: it.id,
                            });

                            if (result.success) {
                              toast.success("Interview deleted successfully!");

                              const updatedInterviews = interviews.filter(
                                (item) => item.id !== it.id,
                              );
                              setInterviews(updatedInterviews);

                              if (it.id === activeId) {
                                setActiveId(
                                  updatedInterviews.length > 0
                                    ? updatedInterviews[0].id
                                    : "",
                                );
                              }
                            } else {
                              toast.error(
                                result.message ||
                                  "Failed to delete the interview. Please try again later!",
                              );
                            }
                          } catch {
                            toast.error(
                              "Have something wrong. Please try again later!",
                            );
                          }
                        }}
                        className="text-destructive cursor-pointer hover:text-red-500! hover:bg-white!"
                      >
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              );
            })}
          </nav>
        </div>

        {/* Profile / Auth */}
        <div className="border-t border-sidebar-border p-3">
          {isLoading ? (
            <div className="flex items-center justify-center py-3">
              <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent" />
            </div>
          ) : isAuthenticated && user ? (
            <div className="flex items-center gap-3 rounded-xl px-2 py-2 transition-colors hover:bg-sidebar-accent">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
                {initials}
              </div>
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-medium text-sidebar-foreground">
                  {user.name}
                </div>
                <div className="truncate text-xs text-muted-foreground">
                  {user.email}
                </div>
              </div>
              <button
                aria-label={t("settings")}
                onClick={() => setSettingsOpen(true)}
                className="rounded-md p-1.5 cursor-pointer text-muted-foreground transition-colors hover:bg-background hover:text-foreground"
              >
                <Settings className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <button
                onClick={() => setAuthOpen(true)}
                className="flex flex-1 items-center cursor-pointer justify-center gap-2 rounded-xl bg-primary px-3 py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary-hover"
              >
                <LogIn className="h-4 w-4" />
                {t("login")}
              </button>
              <button
                aria-label={t("settings")}
                onClick={() => setSettingsOpen(true)}
                className="rounded-xl border cursor-pointer border-sidebar-border p-2.5 text-muted-foreground transition-colors hover:bg-sidebar-accent hover:text-foreground"
              >
                <Settings className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      </aside>

      <NewInterviewDialog open={newOpen} onOpenChange={setNewOpen} />
      <SettingsDialog
        open={settingsOpen}
        onOpenChange={setSettingsOpen}
        onLogout={isAuthenticated ? handleLogout : undefined}
      />
      <AuthDialog open={authOpen} onOpenChange={setAuthOpen} />
    </>
  );
}
