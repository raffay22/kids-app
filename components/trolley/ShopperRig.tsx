"use client";

import { useRef, type ReactNode } from "react";
import RealisticKidShopper from "@/components/coin-shop/RealisticKidShopper";
import { GroceryModel } from "@/components/trolley/GroceryModel";
import type { ShopperChoice, TrolleyShelfItem } from "@/utils/trolleyCatalog";

/**
 * Supermarket Trolley Shopper Rig — uses the exact sculpted 3D Boy & Girl
 * character models and Amazon-style Supermarket Trolley from Coin Shop!
 */
export default function ShopperRig({
  shopper,
  trolleyZRef,
  travelRef,
  cartBounceKey,
  landedItems,
  lookSide = 0,
  renderCartItem,
}: {
  shopper: ShopperChoice;
  trolleyZRef: React.MutableRefObject<number>;
  travelRef: React.MutableRefObject<number>;
  cartBounceKey: number;
  landedItems: TrolleyShelfItem[];
  lookSide?: number;
  /** Coin shop can pass premium toy meshes; trolley keeps grocery defaults. */
  renderCartItem?: (item: TrolleyShelfItem, scale: number) => ReactNode;
}) {
  const trolleyXRef = useRef(0);

  return (
    <RealisticKidShopper
      shopper={shopper}
      trolleyXRef={trolleyXRef}
      trolleyZRef={trolleyZRef}
      travelRef={travelRef}
      cartBounceKey={cartBounceKey}
      landedItems={landedItems}
      lookSide={lookSide}
      renderCartItem={(item, scale) =>
        renderCartItem ? (
          renderCartItem(item, scale)
        ) : (
          <GroceryModel
            shape={item.shape}
            color={item.color}
            word={item.word}
            scale={scale}
          />
        )
      }
    />
  );
}
