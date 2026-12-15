import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { HRMSWorkspace } from "./HRMSWorkspace";
describe("HRMSWorkspace",()=>{
 it("discloses that lifecycle records are preview-only",()=>{render(<HRMSWorkspace onNavigate={vi.fn()}/>);expect(screen.getByText(/HRMS preview only/i)).toBeInTheDocument();expect(screen.getByText("Recruitment pipeline")).toBeInTheDocument();});
 it("filters recruitment candidates by stage",()=>{render(<HRMSWorkspace onNavigate={vi.fn()}/>);fireEvent.change(screen.getByRole("combobox",{name:"Filter candidate stage"}),{target:{value:"Interview"}});expect(screen.getByText("Ananya Krishnan")).toBeInTheDocument();expect(screen.queryByText("Rohan Mathew")).not.toBeInTheDocument();});
 it("routes daily workforce administration to Workforce",()=>{const onNavigate=vi.fn();render(<HRMSWorkspace onNavigate={onNavigate}/>);fireEvent.click(screen.getByRole("button",{name:/Open workforce operations/i}));expect(onNavigate).toHaveBeenCalledWith("Workforce");});
});
