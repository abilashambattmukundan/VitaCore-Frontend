import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ManagementWorkspace } from "./ManagementWorkspace";
describe("ManagementWorkspace",()=>{
 it("discloses that executive indicators are sample data",()=>{render(<ManagementWorkspace onNavigate={vi.fn()}/>);expect(screen.getByText(/Management intelligence preview/i)).toBeInTheDocument();expect(screen.getByText("Leadership attention")).toBeInTheDocument();});
 it("routes executive finance indicators to Accounts",()=>{const onNavigate=vi.fn();render(<ManagementWorkspace onNavigate={onNavigate}/>);fireEvent.click(screen.getByRole("button",{name:/Open Accounts/i}));expect(onNavigate).toHaveBeenCalledWith("Accounts");});
 it("routes operational indicators to their owning workspace",()=>{const onNavigate=vi.fn();render(<ManagementWorkspace onNavigate={onNavigate}/>);fireEvent.click(screen.getByRole("button",{name:/Hospital operations/i}));expect(onNavigate).toHaveBeenCalledWith("Hospital operations");});
});
