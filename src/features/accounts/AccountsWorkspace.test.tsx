import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { AccountsWorkspace } from "./AccountsWorkspace";
describe("AccountsWorkspace",()=>{
 it("discloses ledger preview and billing ownership",()=>{render(<AccountsWorkspace onNavigate={vi.fn()}/>);expect(screen.getByText(/Accounts preview only/i)).toBeInTheDocument();expect(screen.getByText("Chart of accounts")).toBeInTheDocument();});
 it("filters the chart of accounts by group",()=>{render(<AccountsWorkspace onNavigate={vi.fn()}/>);fireEvent.change(screen.getByRole("combobox",{name:"Filter account group"}),{target:{value:"Expense"}});expect(screen.getByText("Staff costs")).toBeInTheDocument();expect(screen.queryByText("Operating bank")).not.toBeInTheDocument();});
 it("navigates patient receivables to the Billing owner",()=>{const onNavigate=vi.fn();render(<AccountsWorkspace onNavigate={onNavigate}/>);fireEvent.click(screen.getByRole("button",{name:/Open patient billing/i}));expect(onNavigate).toHaveBeenCalledWith("Billing");});
});
