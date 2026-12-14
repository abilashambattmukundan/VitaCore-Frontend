import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Badge } from "./Badge";
import { Button } from "./Button";
import { Panel } from "./Panel";
import { TextField } from "./TextField";

describe("shared UI primitives", () => {
  it("renders a button with a safe non-submit default and requested variant", () => {
    render(<Button variant="secondary">Save changes</Button>);
    const button = screen.getByRole("button", { name: "Save changes" });
    expect(button).toHaveAttribute("type", "button");
    expect(button).toHaveClass("vc-button--secondary");
  });

  it("renders a status badge with its semantic tone", () => {
    render(<Badge tone="success">Active</Badge>);
    expect(screen.getByText("Active")).toHaveClass("vc-badge--success");
  });

  it("associates field labels and validation messages accessibly", () => {
    render(<TextField label="Email address" type="email" error="Enter a valid email" />);
    const field = screen.getByRole("textbox", { name: "Email address" });
    expect(field).toHaveAttribute("aria-invalid", "true");
    expect(field).toHaveAttribute("aria-describedby");
    expect(screen.getByRole("alert")).toHaveTextContent("Enter a valid email");
  });

  it("keeps the shared panel semantic and content-forward", () => {
    render(<Panel aria-label="Patient summary"><h2>Patient summary</h2></Panel>);
    expect(screen.getByRole("region", { name: "Patient summary" })).toBeInTheDocument();
  });
});
