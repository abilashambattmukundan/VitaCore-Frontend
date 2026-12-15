import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { PharmacyWorkspace } from "./PharmacyWorkspace";

describe("PharmacyWorkspace", () => {
  it("discloses preview-only medication and inventory workflows", () => {
    render(<PharmacyWorkspace />);
    expect(screen.getByText(/not a prescribing or dispensing system/i)).toBeInTheDocument();
    expect(screen.getByText("Medicine inventory")).toBeInTheDocument();
  });
});
