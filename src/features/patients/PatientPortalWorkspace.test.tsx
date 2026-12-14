import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { PatientPortalWorkspace } from "./PatientPortalWorkspace";

describe("patient portal preview", () => {
  it("identifies the preview boundary and displays the selected profile", () => {
    render(<PatientPortalWorkspace />);
    expect(screen.getByText(/Fictional patient portal preview/i)).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /Welcome back, Alex/i })).toBeInTheDocument();
  });
  it("switches the selected family profile and filters its records", () => {
    render(<PatientPortalWorkspace />);
    fireEvent.change(screen.getAllByRole("combobox")[0], { target: { value: "VC-1002" } });
    expect(screen.getByRole("heading", { name: /Welcome back, Sophie/i })).toBeInTheDocument();
    fireEvent.click(screen.getAllByRole("button", { name: /Health records/i })[0]);
    expect(screen.getByText("Dental imaging report")).toBeInTheDocument();
    expect(screen.queryByText("Outpatient visit summary")).not.toBeInTheDocument();
  });
  it("keeps consent controls explicitly labelled as local preview preferences", () => {
    render(<PatientPortalWorkspace />);
    fireEvent.click(screen.getAllByRole("button", { name: /Insurance & consent/i })[0]);
    const toggle = screen.getByRole("switch", { name: /Toggle Care team access preview preference/i });
    expect(toggle).toHaveAttribute("aria-checked", "true");
    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute("aria-checked", "false");
    expect(screen.getByText(/These switches change only this local preview/i)).toBeInTheDocument();
  });
  it("creates only a local appointment request and makes the limitation clear", () => {
    render(<PatientPortalWorkspace />);
    fireEvent.click(screen.getAllByRole("button", { name: /Request appointment/i })[0]);
    fireEvent.click(screen.getByRole("button", { name: /Submit local request/i }));
    expect(screen.getByText(/Appointment request saved locally/i)).toBeInTheDocument();
    expect(screen.getByText(/no slot was reserved or clinic notified/i)).toBeInTheDocument();
  });
  it("saves message drafts locally and states they are not delivered", () => {
    render(<PatientPortalWorkspace />);
    fireEvent.click(screen.getAllByRole("button", { name: /Messages/i })[0]);
    fireEvent.click(screen.getByRole("button", { name: /New message/i }));
    fireEvent.change(screen.getByPlaceholderText("Message subject"), { target: { value: "Follow-up question" } });
    fireEvent.change(screen.getByPlaceholderText(/Do not include real health/i), { target: { value: "Please contact me." } });
    fireEvent.click(screen.getByRole("button", { name: /Save local message/i }));
    expect(screen.getByText(/Message saved in this local preview/i)).toBeInTheDocument();
    expect(screen.getByText("Follow-up question")).toBeInTheDocument();
  });
});