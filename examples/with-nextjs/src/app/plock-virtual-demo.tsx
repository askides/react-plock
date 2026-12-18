"use client";

import { useCallback, useState } from "react";
import { PlockVirtual } from "react-plock/virtual";
import { createPins, pinHeight } from "./pins";
import { Header } from "./ui/header";
import { PinCard } from "./ui/pin-card";

const PAGE_SIZE = 1000;
const MAX_PINS = 50_000;

export function PlockVirtualDemo({
  gridHref,
  virtualHref,
}: {
  gridHref: string;
  virtualHref: string;
}) {
  const [pins, setPins] = useState(() => {
    return createPins(0, PAGE_SIZE);
  });

  const loadMore = useCallback(() => {
    setPins((prev) => {
      return prev.length >= MAX_PINS ? prev : [...prev, ...createPins(prev.length, PAGE_SIZE)];
    });
  }, []);

  return (
    <div className="page">
      <Header active="virtual" gridHref={gridHref} virtualHref={virtualHref}>
        <span className="stat">
          {pins.length.toLocaleString("en-US")} of {MAX_PINS.toLocaleString("en-US")} loaded
        </span>
      </Header>

      <PlockVirtual
        items={pins}
        getKey={(pin) => {
          return pin.id;
        }}
        estimateHeight={pinHeight}
        onEndReached={loadMore}
        columns={{ base: 2, 640: 3, 900: 4, 1200: 5, 1600: 6 }}
        gap={{ base: 12, 640: 16 }}
        render={(pin) => {
          return <PinCard pin={pin} />;
        }}
      />
    </div>
  );
}
