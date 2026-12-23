import { describe, expect, it } from "vitest";
import type { Metadata, OpenGraph } from "next";

import { publicPageMetadata } from "@/lib/core/public-page-metadata";
import { MASTER_BRAND_NAME } from "@/lib/core/platform-brand";
import { metadata as aboutMetadata } from "@/app/about/page";
import { metadata as contactMetadata } from "@/app/contact/page";
import { metadata as rootMetadata } from "@/app/layout";

describe("publicPageMetadata", () => {
  it("emits a per-page canonical and og:url", () => {
    const meta = publicPageMetadata("/about", {
      title: "About | Ravikisan's Platform",
      description: "About page",
    });
    expect(meta.alternates?.canonical).toBe("/about");
    const og = meta.openGraph as OpenGraph | undefined;
    expect(og?.url).toBe("/about");
    expect(og?.siteName).toBe(MASTER_BRAND_NAME);
  });

  it("normalizes a path without a leading slash", () => {
    const meta = publicPageMetadata("contact", { title: "t", description: "d" });
    expect(meta.alternates?.canonical).toBe("/contact");
  });
});

describe("public page metadata (audit defect 04)", () => {
  it("root layout declares the homepage canonical and og:url", () => {
    expect(rootMetadata.alternates?.canonical).toBe("/");
    const og = rootMetadata.openGraph as OpenGraph | undefined;
    expect(og?.url).toBe("/");
    expect(og?.siteName).toBe(MASTER_BRAND_NAME);
  });

  it("about declares its own canonical and og:url", () => {
    expect((aboutMetadata as Metadata).alternates?.canonical).toBe("/about");
    const og = (aboutMetadata as Metadata).openGraph as OpenGraph | undefined;
    expect(og?.url).toBe("/about");
  });

  it("contact declares its own canonical and og:url", () => {
    expect((contactMetadata as Metadata).alternates?.canonical).toBe("/contact");
    const og = (contactMetadata as Metadata).openGraph as OpenGraph | undefined;
    expect(og?.url).toBe("/contact");
  });
});
