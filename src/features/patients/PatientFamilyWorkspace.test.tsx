import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { PatientFamilyWorkspace } from "./PatientFamilyWorkspace";

describe("patient and family workspace", () => {
  it("shows a clear preview boundary before family data is used", () => {
    render(<PatientFamilyWorkspace />);
    expect(screen.getByText(/Fictional family profiles and coverage information/i)).toBeInTheDocument();
  });
  it("adds a family profile after validating its name and age", () => {
    render(<PatientFamilyWorkspace />);
    fireEvent.click(screen.getAllByRole("button", { name: /add family member/i })[0]);
    fireEvent.change(screen.getByLabelText("Full name"), { target: { value: "Taylor Morgan" } });
    fireEvent.change(screen.getByLabelText("Age"), { target: { value: "12" } });
    fireEvent.click(screen.getByRole("button", { name: /add member/i }));
    expect(screen.getByRole("heading", { name: "Taylor Morgan" })).toBeInTheDocument();
    expect(screen.getByText(/Family member added to this demonstration profile/i)).toBeInTheDocument();
  });
  it("rejects an invalid age instead of silently coercing it", () => {
    render(<PatientFamilyWorkspace />);
    fireEvent.click(screen.getAllByRole("button", { name: /add family member/i })[0]);
    fireEvent.change(screen.getByLabelText("Full name"), { target: { value: "Taylor Morgan" } });
    fireEvent.change(screen.getByLabelText("Age"), { target: { value: "150" } });
    expect(screen.getByRole("alert")).toHaveTextContent("between 0 and 120");
    expect(screen.getByRole("button", { name: /add member/i })).toBeDisabled();
  });
});