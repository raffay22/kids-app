import type { Metadata } from "next";
import MyHomeClientLoader from "@/components/home/MyHomeClientLoader";

export const metadata: Metadata = {
  title: "My Home",
  description:
    "Decorate your cozy living room with items earned and bought from the Coin Shop!",
};

export default function MyHomePage() {
  return <MyHomeClientLoader />;
}
