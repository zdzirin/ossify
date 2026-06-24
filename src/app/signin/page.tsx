"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { VerificationCodeForm } from "@/components/auth/VerificationCodeForm";
import { Logo, TextLogo } from "@/assets/Logos";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useSessionStore } from "@/lib/stores/session";
import { requestSignInCode, verifySignInCode } from "@/server/actions/auth";

export default function SignInPage() {
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState<"email" | "code">("email");
  const [email, setEmail] = useState("");
  const setUser = useSessionStore((state) => state.setUser);
  const router = useRouter();

  const handleEmailSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);

    try {
      const formData = new FormData(e.target as HTMLFormElement);
      const nextEmail = (formData.get("email") as string).trim();

      const result = await requestSignInCode(nextEmail);
      if (!result.success) {
        toast.error(result.error);
        return;
      }

      setEmail(nextEmail);
      setStep("code");
      toast.success("If an account exists, we sent a verification code.");
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async (code: string) => {
    setLoading(true);

    try {
      const result = await verifySignInCode(email, code);
      if (!result.success) {
        toast.error(result.error);
        return;
      }

      setUser(result.user);
      router.push(result.redirectTo);
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setLoading(true);

    try {
      const result = await requestSignInCode(email);
      if (!result.success) {
        toast.error(result.error);
        return;
      }

      toast.success("If an account exists, we sent a new verification code.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex h-screen flex-col items-center justify-center gap-10 px-6 py-16">
      <TextLogo className="mb-2 w-[200px]" />

      {step === "email" ? (
        <form
          className="flex w-full max-w-sm flex-col gap-3"
          onSubmit={handleEmailSubmit}
        >
          <h1 className="text-2xl font-bold">Sign In</h1>
          <Input
            id="email"
            name="email"
            type="email"
            placeholder="Email"
            required
          />
          <Button type="submit" disabled={loading}>
            {loading ? "Sending code..." : "Continue with email"}
          </Button>
        </form>
      ) : (
        <VerificationCodeForm
          email={email}
          loading={loading}
          onSubmit={handleVerify}
          onResend={handleResend}
          onBack={() => setStep("email")}
        />
      )}

      <p>
        Don&apos;t have an account?{" "}
        <Link href="/signup" className="text-blue-500">
          Sign up
        </Link>
      </p>
    </div>
  );
}
