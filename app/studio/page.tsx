import type { Metadata } from "next";
import { LearnflowApp } from "@/components/learnflow-app";

export const metadata: Metadata = {
  title: "Studio — LearnFlow",
  description: "The LearnFlow studio.",
};

export default function StudioPage() {
  return <LearnflowApp />;
}
