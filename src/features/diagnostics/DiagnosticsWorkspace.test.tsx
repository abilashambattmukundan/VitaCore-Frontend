import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { DiagnosticsWorkspace } from "./DiagnosticsWorkspace";

describe("DiagnosticsWorkspace", () => {
  it("shows the diagnostic coordination boundary and existing service lines", () => {
    render(<DiagnosticsWorkspace onNavigate={vi.fn()} />);
    expect(screen.getByText(/Coordination preview only/i)).toBeInTheDocument();
    expect(screen.getByText("Laboratory")).toBeInTheDocument();
    expect(screen.getByText("Radiology")).toBeInTheDocument();
  });
  it("navigates to the owning laboratory and radiology workspaces", () => {
    const onNavigate = vi.fn();
    render(<DiagnosticsWorkspace onNavigate={onNavigate} />);
    fireEvent.click(screen.getByRole("button", { name: /Open laboratory/i }));
    fireEvent.click(screen.getByRole("button", { name: /Open radiology/i }));
    expect(onNavigate).toHaveBeenNthCalledWith(1, "Laboratory");
    expect(onNavigate).toHaveBeenNthCalledWith(2, "Radiology");
  });
  it("does not make unavailable service lines appear operational", () => {
    render(<DiagnosticsWorkspace onNavigate={vi.fn()} />);
    expect(screen.getByText("Cardiac diagnostics")).toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: /Not yet available/i }).every((button) => (button as HTMLButtonElement).disabled)).toBe(true);
  });
});
