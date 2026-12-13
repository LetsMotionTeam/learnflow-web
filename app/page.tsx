import type { Metadata } from "next";
import { MarketingPage } from "@/components/marketing-page";

export const metadata: Metadata = {
  title: "LearnFlow — lessons you can publish",
  description: "Build a lesson on the page, then publish a link. A free account includes 2 lessons, 2 exams, and 2 trainings. A Gumroad membership removes the limit.",
};

export default function HomePage() {
  return <MarketingPage />;
}
