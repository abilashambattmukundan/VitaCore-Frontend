import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ClinicalDepartmentWorkspace } from "./ClinicalDepartmentWorkspace";

describe("ClinicalDepartmentWorkspace", () => {
  it("does not expose departments or queues without permission", () => {
    render(<ClinicalDepartmentWorkspace organizationId="org-1" branchId="branch-1" permissions={[]}/>);
    expect(screen.getByText(/does not have permission to access clinical departments or work queues/i)).toBeInTheDocument();
  });
});
