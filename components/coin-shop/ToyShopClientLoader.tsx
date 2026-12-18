"use client";

import dynamic from "next/dynamic";

const ToyShopRide = dynamic(
  () => import("@/components/coin-shop/ToyShopRide"),
  {
    ssr: false,
    loading: () => (
      <div className="flex min-h-[70vh] items-center justify-center rounded-3xl bg-amber-50 text-lg font-extrabold text-amber-900 shadow-lg">
        Loading 3D Coin Toy Shop... 🧸
      </div>
    ),
  },
);

export default function ToyShopClientLoader() {
  return <ToyShopRide />;
}
