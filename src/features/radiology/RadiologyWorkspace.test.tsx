import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { RadiologyWorkspace } from "./RadiologyWorkspace";

describe("RadiologyWorkspace", () => {
  it("discloses that no PACS or clinical image interpretation is connected", () => {
    render(<RadiologyWorkspace />);
    expect(screen.getByText(/not a radiology system/i)).toBeInTheDocument();
    expect(screen.getByText("Requests & study tracking")).toBeInTheDocument();
  });
});
