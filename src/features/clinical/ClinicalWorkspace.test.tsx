import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ClinicalWorkspace } from "./ClinicalWorkspace";

describe("ClinicalWorkspace", () => {
  it("clearly identifies encounter information and edits as fictional local previews", () => {
    render(<ClinicalWorkspace />);
    expect(screen.getByText(/Fictional preview data/i)).toBeInTheDocument();
    expect(screen.getByText(/not an electronic health record/i)).toBeInTheDocument();
  });

  it("keeps note and diagnosis edits in an unsigned local draft", () => {
    render(<ClinicalWorkspace />);
    fireEvent.click(screen.getByRole("button", { name: "Clinical notes" }));
    fireEvent.change(screen.getByPlaceholderText("Enter clinician-assessed diagnosis"), { target: { value: "Sample diagnosis draft" } });
    fireEvent.change(screen.getByPlaceholderText(/Document history, examination/i), { target: { value: "Sample note for test" } });
    fireEvent.click(screen.getByRole("button", { name: "Save draft" }));
    expect(screen.getByText(/saved locally/i)).toBeInTheDocument();
    expect(screen.getByText(/not been signed or submitted/i)).toBeInTheDocument();
  });

  it("does not create an encounter without a visit reason", () => {
    render(<ClinicalWorkspace />);
    fireEvent.click(screen.getByRole("button", { name: /New encounter/i }));
    expect(screen.getByRole("button", { name: "Create local draft" })).toBeDisabled();
  });

  it("labels a closed encounter as a local sample state", () => {
    render(<ClinicalWorkspace />);
    fireEvent.click(screen.getByRole("button", { name: "Close sample encounter" }));
    expect(screen.getByText(/marked closed locally/i)).toBeInTheDocument();
    expect(screen.getByText(/No clinical record was transmitted/i)).toBeInTheDocument();
  });
});
