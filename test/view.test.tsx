/** @jsxImportSource @opentui/solid */
import { expect, test } from "bun:test";
import { RGBA } from "@opentui/core";
import { testRender } from "@opentui/solid";
import type { Plugin } from "@opencode/plugin/tui";
import { View } from "../src/tui";

const context = {
  theme: {
    text: { base: RGBA.fromInts(255, 255, 255, 255), muted: RGBA.fromInts(150, 150, 150, 255) },
    background: { raised: { base: RGBA.fromInts(40, 40, 40, 255) } },
  },
  keymap: { dispatch: () => {} },
} as unknown as Plugin.Context;

const long = Array.from({ length: 40 }, () => "word").join(" ");

test("collapses a long recap to three lines with a show more row", async () => {
  const setup = await testRender(
    () => <View context={context} recap={{ text: long }} />,
    { width: 40, height: 16 },
  );
  try {
    const frame = await setup.waitForFrame((text) => text.includes("show more"));
    expect(frame).not.toContain("less");

    const rows = frame.split("\n");
    const row = rows.findIndex((line) => line.includes("show more"));
    expect(row).toBeGreaterThan(0);
    const recapRows = rows.slice(1, row).filter((line) => line.trim().length > 0);
    expect(recapRows).toHaveLength(3);
    await setup.mockMouse.click(rows[row]!.indexOf("show more"), row);
    const expandedFrame = await setup.waitForFrame((text) => text.includes("less"));
    const expandedRows = expandedFrame.split("\n");
    const lessRow = expandedRows.findIndex((line) => line.includes("less"));
    expect(expandedRows.slice(1, lessRow).filter((line) => line.trim().length > 0).length).toBeGreaterThan(3);
  } finally {
    setup.renderer.destroy();
  }
});

test("keeps the previous recap visible while generating", async () => {
  const setup = await testRender(
    () => <View context={context} recap={{ text: "Previous recap stays on screen.", loading: true }} />,
    { width: 40, height: 16 },
  );
  try {
    await setup.renderOnce();
    const frame = setup.captureCharFrame();
    expect(frame).toContain("Previous recap stays on screen.");
    expect(frame).not.toContain("Generating recap");
  } finally {
    setup.renderer.destroy();
  }
});

test("short recaps have no show more row", async () => {
  const setup = await testRender(
    () => <View context={context} recap={{ text: "Small change, next up is the review." }} />,
    { width: 40, height: 16 },
  );
  try {
    await setup.renderOnce();
    expect(setup.captureCharFrame()).not.toContain("show more");
  } finally {
    setup.renderer.destroy();
  }
});
