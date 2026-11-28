import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { MultiFactorResolver } from "firebase/auth";

const mocks = vi.hoisted(() => ({
  forgotPassword: vi.fn(),
  resetPassword: vi.fn(),
  firebaseMfaSendSmsCode: vi.fn(),
  firebaseMfaConfirmSmsAndFinish: vi.fn(),
  clearPhoneRecaptcha: vi.fn(),
}));

vi.mock("next/link", () => ({
  default: ({ href, children, transitionTypes: _transitionTypes, ...props }: {
    href: string;
    children: React.ReactNode;
    transitionTypes?: string[];
  }) => <a href={href} {...props}>{children}</a>,
}));
vi.mock("@/lib/api/auth", () => ({
  forgotPassword: mocks.forgotPassword,
  resetPassword: mocks.resetPassword,
}));
vi.mock("@/lib/firebase/client-auth", () => ({
  clearPhoneRecaptcha: mocks.clearPhoneRecaptcha,
  firebaseMfaConfirmSmsAndFinish: mocks.firebaseMfaConfirmSmsAndFinish,
  firebaseMfaSendSmsCode: mocks.firebaseMfaSendSmsCode,
}));

import { ForgotPasswordForm } from "@/features/auth/components/forgot-password-form";
import { ResetPasswordForm } from "@/features/auth/components/reset-password-form";
import { PasswordStrength } from "@/features/auth/components/password-strength";
import { AuthFeedback } from "@/features/auth/components/auth-feedback";
import { MfaSmsPanel } from "@/features/auth/components/mfa-sms-panel";

beforeEach(() => {
  vi.clearAllMocks();
  mocks.forgotPassword.mockReset();
  mocks.resetPassword.mockReset();
  mocks.firebaseMfaSendSmsCode.mockReset();
  mocks.firebaseMfaConfirmSmsAndFinish.mockReset();
  mocks.clearPhoneRecaptcha.mockReset();
  window.history.replaceState({}, "", "/reset-password");
});

describe("authentication interaction states", () => {
  it("shows password strength as the password improves", () => {
    const { rerender } = render(<PasswordStrength password="" />);
    expect(screen.getByText("Not entered")).toBeInTheDocument();

    rerender(<PasswordStrength password="lowercase" />);
    expect(screen.getByText("Weak")).toBeInTheDocument();

    rerender(<PasswordStrength password="Password1!" />);
    expect(screen.getByText("Strong")).toBeInTheDocument();
    expect(screen.getAllByText("Met:")).toHaveLength(3);
  });

  it("accepts a formatted six-digit SMS code without losing a digit", async () => {
    mocks.firebaseMfaSendSmsCode.mockResolvedValueOnce("verification-id");
    render(
      <MfaSmsPanel
        resolver={{} as MultiFactorResolver}
        onCancel={() => undefined}
        onIdToken={() => undefined}
        onError={() => undefined}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Send SMS code" }));
    const input = await screen.findByLabelText("SMS code");
    expect(input).not.toHaveAttribute("maxlength");
    fireEvent.change(input, { target: { value: "123 456" } });

    expect(input).toHaveValue("123456");
    expect(screen.getByRole("button", { name: "Verify and continue" })).toBeEnabled();
  });

  it("keeps feedback mounted for enter and exit transitions", () => {
    const { rerender } = render(<AuthFeedback message="" />);
    const region = document.querySelector(".auth-feedback-wrap");
    expect(region).toHaveAttribute("data-visible", "false");
    expect(region).toHaveAttribute("aria-hidden", "true");

    rerender(<AuthFeedback message="Check your email" tone="success" />);
    expect(screen.getByRole("status")).toHaveTextContent("Check your email");
    expect(region).toHaveAttribute("data-visible", "true");

    rerender(<AuthFeedback message="" tone="success" />);
    expect(region).toHaveAttribute("data-visible", "false");
  });

  it("keeps MFA actions named while requests are busy", async () => {
    let finishSend: ((value: string) => void) | undefined;
    let finishVerify: ((value: string) => void) | undefined;
    mocks.firebaseMfaSendSmsCode.mockReturnValueOnce(new Promise<string>((resolve) => {
      finishSend = resolve;
    }));
    mocks.firebaseMfaConfirmSmsAndFinish.mockReturnValueOnce(new Promise<string>((resolve) => {
      finishVerify = resolve;
    }));
    const onIdToken = vi.fn();

    render(
      <MfaSmsPanel
        resolver={{} as MultiFactorResolver}
        onCancel={() => undefined}
        onIdToken={onIdToken}
        onError={() => undefined}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Send SMS code" }));
    expect(screen.getByRole("button", { name: "Sending SMS code" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Sending SMS code" })).toHaveAttribute("aria-busy", "true");

    finishSend?.("verification-id");
    const input = await screen.findByLabelText("SMS code");
    fireEvent.change(input, { target: { value: "123456" } });
    fireEvent.click(screen.getByRole("button", { name: "Verify and continue" }));

    expect(screen.getByRole("button", { name: "Verifying SMS code" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Verifying SMS code" })).toHaveAttribute("aria-busy", "true");

    finishVerify?.("id-token");
    await waitFor(() => expect(onIdToken).toHaveBeenCalledWith("id-token"));
  });

  it("disables recovery submission while sending and reveals the confirmation", async () => {
    let finish: (() => void) | undefined;
    mocks.forgotPassword.mockReturnValue(new Promise<void>((resolve) => {
      finish = resolve;
    }));

    render(<ForgotPasswordForm />);
    fireEvent.change(screen.getByLabelText("Email Address"), {
      target: { value: "student@example.com" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Send Reset Link" }));

    const loadingButton = screen.getByRole("button", { name: /sending the link/i });
    expect(loadingButton).toBeDisabled();
    expect(loadingButton).toHaveAttribute("aria-busy", "true");
    expect(mocks.forgotPassword).toHaveBeenCalledWith("student@example.com");

    finish?.();
    const result = await screen.findByRole("status");
    expect(result).toHaveTextContent("Check your inbox");
    expect(result).toHaveFocus();
    expect(screen.getByText("student@example.com")).toBeInTheDocument();
  });

  it("announces recovery failures in a persistent alert", async () => {
    mocks.forgotPassword.mockRejectedValueOnce(new Error("network unavailable"));
    render(<ForgotPasswordForm />);
    fireEvent.change(screen.getByLabelText("Email Address"), {
      target: { value: "student@example.com" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Send Reset Link" }));

    await waitFor(() => expect(screen.getByRole("alert")).toBeInTheDocument());
    expect(screen.getByRole("button", { name: "Send Reset Link" })).toBeEnabled();
  });

  it("rejects reset links without a purpose-bound proof", async () => {
    render(<ResetPasswordForm />);

    await waitFor(() => expect(
      screen.getByText("This reset link is missing or expired"),
    ).toBeInTheDocument());
    expect(screen.queryByLabelText("New password")).not.toBeInTheDocument();
    expect(mocks.resetPassword).not.toHaveBeenCalled();
  });

  it("blocks mismatched passwords before calling recovery", async () => {
    window.history.replaceState({}, "", "/reset-password?oobCode=valid-proof");
    render(<ResetPasswordForm />);

    const password = await screen.findByLabelText("New password");
    await waitFor(() => expect(screen.getByRole("button", { name: "Update Password" })).toBeEnabled());
    fireEvent.change(password, { target: { value: "Password1!" } });
    fireEvent.change(screen.getByLabelText("Confirm new password"), {
      target: { value: "Password2!" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Update Password" }));

    await waitFor(() => expect(screen.getByText("Passwords do not match")).toBeInTheDocument());
    expect(mocks.resetPassword).not.toHaveBeenCalled();
  });

  it("clears the mismatch alert as soon as the confirmation is corrected", async () => {
    window.history.replaceState({}, "", "/reset-password?oobCode=valid-proof");
    render(<ResetPasswordForm />);

    const password = await screen.findByLabelText("New password");
    await waitFor(() => expect(screen.getByRole("button", { name: "Update Password" })).toBeEnabled());
    const confirm = screen.getByLabelText("Confirm new password");
    fireEvent.change(password, { target: { value: "Password1!" } });
    fireEvent.change(confirm, { target: { value: "Password2!" } });
    fireEvent.blur(confirm);

    expect(screen.getByRole("alert")).toHaveTextContent("Passwords do not match.");
    fireEvent.change(confirm, { target: { value: "Password1!" } });

    await waitFor(() => expect(screen.queryByRole("alert")).not.toBeInTheDocument());
    expect(screen.queryByText("Passwords do not match")).not.toBeInTheDocument();
  });

  it("completes a valid Firebase reset and shows the success result", async () => {
    window.history.replaceState({}, "", "/reset-password?oobCode=valid-proof");
    mocks.resetPassword.mockResolvedValueOnce(undefined);
    render(<ResetPasswordForm />);

    const password = await screen.findByLabelText("New password");
    await waitFor(() => expect(screen.getByRole("button", { name: "Update Password" })).toBeEnabled());
    fireEvent.change(password, { target: { value: "Password1!" } });
    fireEvent.change(screen.getByLabelText("Confirm new password"), {
      target: { value: "Password1!" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Update Password" }));

    await waitFor(() => expect(screen.getByText("Password updated")).toBeInTheDocument());
    expect(mocks.resetPassword).toHaveBeenCalledWith({
      password: "Password1!",
      code: "valid-proof",
      oobCode: "valid-proof",
    });
  });
});
