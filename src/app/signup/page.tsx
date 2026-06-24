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
import { requestSignUpCode, verifySignUpCode } from "@/server/actions/auth";

export default function SignupPage() {
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState<"details" | "code">("details");
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const setUser = useSessionStore((state) => state.setUser);
  const router = useRouter();

  const handleDetailsSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);

    try {
      const formData = new FormData(e.target as HTMLFormElement);
      const nextName = (formData.get("name") as string).trim();
      const nextEmail = (formData.get("email") as string).trim();

      const result = await requestSignUpCode(nextEmail, nextName);
      if (!result.success) {
        toast.error(result.error);
        return;
      }

      setName(nextName);
      setEmail(nextEmail);
      setStep("code");
      toast.success("Check your email for a verification code.");
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async (code: string) => {
    setLoading(true);

    try {
      const result = await verifySignUpCode(email, code);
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
      const result = await requestSignUpCode(email, name);
      if (!result.success) {
        toast.error(result.error);
        return;
      }

      toast.success("We sent a new verification code.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex h-screen flex-1 flex-col items-center justify-center gap-10 px-6 py-16">
      <TextLogo className="mb-2 w-[200px]" />

      {step === "details" ? (
        <form
          className="flex w-full max-w-sm flex-col gap-3"
          onSubmit={handleDetailsSubmit}
        >
          <h1 className="text-2xl font-bold">Sign Up</h1>
          <Input
            id="name"
            name="name"
            type="text"
            placeholder="Name"
            required
          />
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
          onBack={() => setStep("details")}
        />
      )}

      <p>
        Already have an account?{" "}
        <Link href="/signin" className="text-blue-500">
          Sign in
        </Link>
      </p>
    </div>
  );
}
