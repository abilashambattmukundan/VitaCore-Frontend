import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ProcurementWorkspace } from "./ProcurementWorkspace";
describe("ProcurementWorkspace",()=>{
 it("discloses that purchasing is a preview and inventory has a separate owner",()=>{render(<ProcurementWorkspace onNavigate={vi.fn()}/>);expect(screen.getByText(/Procurement preview only/i)).toBeInTheDocument();expect(screen.getByText("Vendor register")).toBeInTheDocument();});
 it("filters requisitions by lifecycle status",()=>{render(<ProcurementWorkspace onNavigate={vi.fn()}/>);fireEvent.change(screen.getByRole("combobox",{name:"Filter requisition status"}),{target:{value:"Submitted"}});expect(screen.getByText("REQ-6201")).toBeInTheDocument();expect(screen.queryByText("REQ-6200")).not.toBeInTheDocument();});
 it("routes stock review to Pharmacy",()=>{const onNavigate=vi.fn();render(<ProcurementWorkspace onNavigate={onNavigate}/>);fireEvent.click(screen.getByRole("button",{name:/Open pharmacy stock/i}));expect(onNavigate).toHaveBeenCalledWith("Pharmacy");});
});
