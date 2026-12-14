import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { OperationsWorkspace } from "./OperationsWorkspace";

describe("OperationsWorkspace", () => {
  it("discloses preview scope and reuses existing operational workspaces", () => {
    render(<OperationsWorkspace onNavigate={vi.fn()} />);
    expect(screen.getByText(/Fictional operations preview/i)).toBeInTheDocument();
    expect(screen.getByText(/does not create a second queue, ADT, bed/i)).toBeInTheDocument();
    expect(screen.getByText("One source of truth per operational domain")).toBeInTheDocument();
  });

  it("filters patient-flow summary by department", () => {
    render(<OperationsWorkspace onNavigate={vi.fn()} />);
    fireEvent.change(screen.getByRole("combobox", { name: "Filter operations by department" }), { target: { value: "Dental" } });
    expect(screen.getByText("1 waiting or checked in")).toBeInTheDocument();
  });

  it("navigates to the existing queue instead of creating a duplicate workflow", () => {
    const onNavigate = vi.fn();
    render(<OperationsWorkspace onNavigate={onNavigate} />);
    fireEvent.click(screen.getByRole("button", { name: /Open queue/i }));
    expect(onNavigate).toHaveBeenCalledWith("Smart queue");
  });

  it("links workforce exceptions to the workforce owner module", () => {
    const onNavigate = vi.fn();
    render(<OperationsWorkspace onNavigate={onNavigate} />);
    fireEvent.click(screen.getByRole("button", { name: "Open Workforce" }));
    expect(onNavigate).toHaveBeenCalledWith("Workforce");
  });
});
