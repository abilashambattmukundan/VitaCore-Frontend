import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { InsuranceWorkspace } from "./InsuranceWorkspace";

describe("InsuranceWorkspace", () => {
  it("discloses that sample policies are not verified coverage", () => {
    render(<InsuranceWorkspace onNavigate={vi.fn()} />);
    expect(screen.getByText(/not an eligibility or coverage determination/i)).toBeInTheDocument();
    expect(screen.getByText("Policy & member coverage")).toBeInTheDocument();
  });
  it("filters member policies by coverage type", () => {
    render(<InsuranceWorkspace onNavigate={vi.fn()} />);
    fireEvent.change(screen.getByRole("combobox", { name: "Filter coverage type" }), { target: { value: "Individual" } });
    expect(screen.getByText("Evergreen Individual Care")).toBeInTheDocument();
    expect(screen.queryByText("Northstar Health Cover")).not.toBeInTheDocument();
  });
  it("routes claim management to the existing billing owner", () => {
    const onNavigate = vi.fn();
    render(<InsuranceWorkspace onNavigate={onNavigate} />);
    fireEvent.click(screen.getByRole("button", { name: /Manage in Billing/i }));
    expect(onNavigate).toHaveBeenCalledWith("Billing");
  });
});
