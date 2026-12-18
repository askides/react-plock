"use client";

import { useState } from "react";
import { Masonry } from "react-plock";
import { createPins } from "./pins";
import { Header } from "./ui/header";
import { PinCard } from "./ui/pin-card";
import { Segmented } from "./ui/segmented";

const FEW = 30;
const MANY = 5000;
const fewPins = createPins(0, FEW);
const manyPins = createPins(0, MANY);

type Layout = "default" | "balanced";
type Size = "few" | "many";

export function MasonryDemo({ gridHref, virtualHref }: { gridHref: string; virtualHref: string }) {
  const [layout, setLayout] = useState<Layout>("balanced");
  const [size, setSize] = useState<Size>("few");
  const pins = size === "many" ? manyPins : fewPins;

  return (
    <div className="page">
      <Header active="grid" gridHref={gridHref} virtualHref={virtualHref}>
        <Segmented<Layout>
          label="Layout"
          value={layout}
          onChange={setLayout}
          options={[
            { value: "default", label: "Default" },
            { value: "balanced", label: "Balanced" },
          ]}
        />
        <Segmented<Size>
          label="Items"
          value={size}
          onChange={setSize}
          options={[
            { value: "few", label: String(FEW) },
            { value: "many", label: MANY.toLocaleString("en-US") },
          ]}
        />
      </Header>

      <Masonry
        items={pins}
        config={{
          columns: [2, 3, 4, 5],
          gap: [12, 16, 20, 20],
          media: [640, 900, 1200, 1500],
          useBalancedLayout: layout === "balanced",
        }}
        render={(pin) => {
          return <PinCard pin={pin} />;
        }}
      />
    </div>
  );
}
