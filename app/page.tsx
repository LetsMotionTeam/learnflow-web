import type { Metadata } from "next";
import { MarketingPage } from "@/components/marketing-page";

export const metadata: Metadata = {
  title: "LearnFlow — lessons you can publish",
  description: "Build a lesson on the page, with quizzes and branches, then hand the class a link. The studio is free to open. The license is a membership on Gumroad.",
};

export default function HomePage() {
  return <MarketingPage />;
}
