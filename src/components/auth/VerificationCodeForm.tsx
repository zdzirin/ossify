"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";

type VerificationCodeFormProps = {
  email: string;
  loading: boolean;
  onSubmit: (code: string) => Promise<void>;
  onResend: () => Promise<void>;
  onBack: () => void;
};

export function VerificationCodeForm({
  email,
  loading,
  onSubmit,
  onResend,
  onBack,
}: VerificationCodeFormProps) {
  const [code, setCode] = useState("");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    await onSubmit(code);
  };

  return (
    <div className="flex w-full max-w-sm flex-col gap-4">
      <p className="text-center text-sm text-muted-foreground">
        We sent a 6-digit code to <span className="font-medium">{email}</span>.
      </p>
      <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
        <div className="flex justify-center">
          <InputOTP
            maxLength={6}
            value={code}
            onChange={setCode}
            disabled={loading}
            autoComplete="one-time-code"
          >
            <InputOTPGroup>
              {Array.from({ length: 6 }, (_, index) => (
                <InputOTPSlot
                  key={index}
                  index={index}
                  className="size-12 text-lg"
                />
              ))}
            </InputOTPGroup>
          </InputOTP>
        </div>
        <Button type="submit" disabled={loading || code.length !== 6}>
          {loading ? "Verifying..." : "Verify code"}
        </Button>
      </form>
      <div className="flex items-center justify-between text-sm">
        <button
          type="button"
          className="text-muted-foreground hover:text-foreground"
          onClick={onBack}
        >
          Use a different email
        </button>
        <button
          type="button"
          className="text-blue-500 hover:underline disabled:opacity-50"
          disabled={loading}
          onClick={onResend}
        >
          Resend code
        </button>
      </div>
    </div>
  );
}
