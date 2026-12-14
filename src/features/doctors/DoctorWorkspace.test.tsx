import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { DoctorWorkspace } from "./DoctorWorkspace";
describe("DoctorWorkspace",()=>{
 it("discloses fictional preview data and unavailable live systems",()=>{render(<DoctorWorkspace onNavigate={vi.fn()}/>);expect(screen.getByText(/Fictional preview environment/i)).toBeInTheDocument();expect(screen.getByText(/No live EHR, scheduling/i)).toBeInTheDocument();});
 it("filters the schedule by patient and visit text",()=>{render(<DoctorWorkspace onNavigate={vi.fn()}/>);fireEvent.change(screen.getByRole("textbox",{name:"Search schedule"}),{target:{value:"Sophie"}});expect(screen.getByText("Sophie Morgan")).toBeInTheDocument();expect(screen.queryByText("Lucas Morgan")).not.toBeInTheDocument();});
 it("keeps task updates local and announces the preview boundary",()=>{render(<DoctorWorkspace onNavigate={vi.fn()}/>);fireEvent.click(screen.getAllByRole("button",{name:/Mark reviewed/i})[0]);expect(screen.getByRole("status")).toHaveTextContent(/updated locally/i);expect(screen.getAllByText("Completed").length).toBeGreaterThan(0);});
 it("opens the clinical workspace from the primary action",()=>{const onNavigate=vi.fn();render(<DoctorWorkspace onNavigate={onNavigate}/>);fireEvent.click(screen.getByRole("button",{name:/Open clinical workspace/i}));expect(onNavigate).toHaveBeenCalledWith("Clinical workspace");});
});
