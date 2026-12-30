import type { Metadata } from "next";
import HomeDashboard from "@/components/HomeDashboard";

export const metadata: Metadata = {
  title: "Explore All Activities",
};

export default function DashboardPage() {
  return <HomeDashboard />;
}
