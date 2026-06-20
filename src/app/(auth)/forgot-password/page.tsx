"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { ArrowLeft, Mail, Zap } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type ForgotPasswordResponse = {
  success: boolean;
  message?: string;
  resetUrl?: string;
};

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [resetUrl, setResetUrl] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setError("");
    setResetUrl("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email }),
      });

      const data = (await response.json()) as ForgotPasswordResponse;

      if (!response.ok || !data.success) {
        setError(data.message || "Failed to create reset link");
        return;
      }

      setMessage(
        data.message || "If an account exists, a reset link is ready"
      );
      setResetUrl(data.resetUrl || "");
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <main className="relative min-h-svh overflow-hidden bg-[#101012] px-4 py-8 text-white sm:px-6 lg:px-8">
      <div className="absolute left-[-12rem] top-[-12rem] size-[28rem] rounded-full bg-[#7d78ff]/10 blur-3xl" />
      <div className="absolute bottom-[-12rem] right-[-10rem] size-[26rem] rounded-full bg-[#4a35ff]/12 blur-3xl" />

      <section className="relative mx-auto flex min-h-[calc(100svh-4rem)] w-full max-w-[460px] flex-col justify-center">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-5 flex size-14 items-center justify-center rounded-xl bg-[#7c76ff] shadow-xl shadow-[#7c76ff]/20">
            <Zap className="size-7 text-[#17164a]" fill="currentColor" />
          </div>
          <h1 className="text-3xl font-semibold tracking-tight text-[#f3f1f7]">
            Reset your password
          </h1>
          <p className="mt-2 text-base text-[#cfccd8]">
            Enter your email and we will create a reset link.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-[#4b4b63] bg-[#1c1b20]/95 p-5 shadow-2xl shadow-black/35 backdrop-blur sm:p-8"
        >
          <label
            htmlFor="email"
            className="mb-2 block text-sm font-medium text-[#dedbea]"
          >
            Work Email
          </label>
          <div className="relative">
            <Mail className="absolute left-4 top-1/2 size-5 -translate-y-1/2 text-[#c8c5d4]" />
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="name@company.com"
              autoComplete="email"
              required
              className="h-12 border-[#565469] bg-[#232228] pl-12 pr-4 text-[#f4f2f8] placeholder:text-[#878492] focus-visible:border-[#aaa6ff] focus-visible:ring-[#aaa6ff]/25"
            />
          </div>

          {error ? (
            <p className="mt-4 rounded-lg border border-red-400/20 bg-red-500/10 px-3 py-2 text-sm text-red-200">
              {error}
            </p>
          ) : null}

          {message ? (
            <div className="mt-4 rounded-lg border border-[#7c76ff]/25 bg-[#7c76ff]/10 px-3 py-2 text-sm text-[#d9d7ff]">
              <p>{message}</p>
              {resetUrl ? (
                <Link
                  href={resetUrl}
                  className="mt-2 block break-all font-semibold text-[#c9c6ff] underline underline-offset-4 hover:text-white"
                >
                  Open local reset link
                </Link>
              ) : null}
            </div>
          ) : null}

          <Button
            type="submit"
            disabled={isLoading}
            className="mt-8 h-12 w-full bg-[#bbb8ff] text-base font-semibold text-[#090879] hover:bg-[#cfcdff]"
          >
            {isLoading ? "Creating link..." : "Send Reset Link"}
          </Button>
        </form>

        <Link
          href="/login"
          className="mx-auto mt-8 inline-flex items-center gap-2 text-sm font-semibold text-[#c9c6ff] hover:text-white"
        >
          <ArrowLeft className="size-4" />
          Back to sign in
        </Link>
      </section>
    </main>
  );
}
