import { ChatArea } from "@/app/_components/ChatArea";
import { FeedbackPanel } from "@/app/_components/FeedbackPannel";
import { InterviewSidebar } from "@/app/_components/SlideBar";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Interviewly — AI Technical Interview Practice" },
      {
        name: "description",
        content:
          "Practice real technical interviews with an AI interviewer. Live feedback on communication, technical skill, confidence, and problem solving.",
      },
      {
        property: "og:title",
        content: "Interviewly — AI Technical Interview Practice",
      },
      {
        property: "og:description",
        content:
          "A calm, focused AI interview experience with live scoring and feedback.",
      },
    ],
  }),
  component: Index,
});

export function Index() {
  return (
    <div className="flex h-screen w-full overflow-hidden bg-background">
      <InterviewSidebar />
      <ChatArea />
      <FeedbackPanel />
    </div>
  );
}
