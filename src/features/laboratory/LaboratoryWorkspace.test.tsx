import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { LaboratoryWorkspace } from "./LaboratoryWorkspace";

describe("LaboratoryWorkspace", () => {
  it("discloses that sample results are not clinical results", () => {
    render(<LaboratoryWorkspace />);
    expect(screen.getByText(/not a diagnostic system/i)).toBeInTheDocument();
    expect(screen.getByText("Test orders & specimen tracking")).toBeInTheDocument();
  });
});
