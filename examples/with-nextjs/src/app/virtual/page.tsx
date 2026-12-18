"use client";

import Link from "next/link";
import { useCallback, useState } from "react";
import { VirtualMasonry } from "react-plock/virtual";

type Pin = { id: number; ratio: number; color: string };

const PAGE_SIZE = 1000;
const MAX_ITEMS = 50_000;
const colors = ["#D32F2F", "#00796B", "#1976D2", "#2E7D32", "#F57F17", "#C2185B", "#4527A0"];

function createPins(start: number, count: number): Pin[] {
  return Array.from({ length: count }, (_, idx) => {
    const id = start + idx;

    // Width / height, between 0.5 (tall) and 1.5 (wide), like photos.
    return { id, ratio: 0.5 + ((id * 7919) % 100) / 100, color: colors[id % colors.length] };
  });
}

export default function VirtualPage() {
  const [pins, setPins] = useState(() => {
    return createPins(0, PAGE_SIZE);
  });

  const loadMore = useCallback(() => {
    setPins((prev) => {
      return prev.length >= MAX_ITEMS ? prev : [...prev, ...createPins(prev.length, PAGE_SIZE)];
    });
  }, []);

  return (
    <div style={{ padding: "16px", fontFamily: "system-ui" }}>
      <p>
        <Link href="/">Back to the regular grid</Link> · {pins.length.toLocaleString()} pins loaded,
        up to {MAX_ITEMS.toLocaleString()}
      </p>

      <VirtualMasonry
        items={pins}
        getKey={(pin) => {
          return pin.id;
        }}
        estimateHeight={(pin, columnWidth) => {
          return columnWidth / pin.ratio;
        }}
        onEndReached={loadMore}
        config={{
          columns: [2, 3, 5],
          gap: [8, 12, 16],
          media: [640, 1024, 1280],
        }}
        render={(pin) => {
          return (
            <div
              style={{
                aspectRatio: pin.ratio,
                backgroundColor: pin.color,
                borderRadius: 12,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#FFF",
                fontSize: "18px",
                fontWeight: "bold",
              }}
            >
              {`#${pin.id}`}
            </div>
          );
        }}
      />
    </div>
  );
}
