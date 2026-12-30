import type { Metadata } from "next";
import HomeLanding from "@/components/HomeLanding";

export const metadata: Metadata = {
  title: "Home",
};

export default function Home() {
  return <HomeLanding />;
}
