"use client";

import { useCallback, useState } from "react";
import { VirtualMasonry } from "react-plock/virtual";
import { createPins, pinHeight } from "./pins";
import { Header } from "./ui/header";
import { PinCard } from "./ui/pin-card";

const PAGE_SIZE = 1000;
const MAX_PINS = 50_000;

export function VirtualDemo({ gridHref, virtualHref }: { gridHref: string; virtualHref: string }) {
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
          <strong>{pins.length.toLocaleString("en-US")}</strong> of{" "}
          {MAX_PINS.toLocaleString("en-US")} tiles loaded. Only the tiles on screen are in the DOM.
        </span>
      </Header>

      <VirtualMasonry
        items={pins}
        getKey={(pin) => {
          return pin.id;
        }}
        estimateHeight={pinHeight}
        onEndReached={loadMore}
        config={{
          columns: [2, 3, 4, 5],
          gap: [12, 16, 20, 20],
          media: [640, 900, 1200, 1500],
        }}
        render={(pin) => {
          return <PinCard pin={pin} />;
        }}
      />
    </div>
  );
}
