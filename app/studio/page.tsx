import { LearnflowApp } from "@/components/learnflow-app";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Studio — LearnFlow",
  description: "The LearnFlow studio.",
  path: "/studio",
});

export default function StudioPage() {
  return <LearnflowApp />;
}
