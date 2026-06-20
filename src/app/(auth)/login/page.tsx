"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { Eye, EyeOff, Zap } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type AuthResponse = {
  success: boolean;
  message?: string;
};

function getCallbackUrl() {
  if (typeof window === "undefined") {
    return "/dashboard";
  }

  const callbackUrl = new URLSearchParams(
    window.location.search
  ).get("callbackUrl");

  return callbackUrl?.startsWith("/") ? callbackUrl : "/dashboard";
}

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      const data = (await response.json()) as AuthResponse;

      if (!response.ok || !data.success) {
        setError(data.message || "Login failed");
        return;
      }

      router.push(getCallbackUrl());
      router.refresh();
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <main className="relative min-h-svh overflow-hidden bg-[#101012] px-4 py-8 text-white sm:px-6 lg:px-8">
      <div className="absolute left-[-12rem] top-[-12rem] size-[28rem] rounded-full bg-[#7d78ff]/10 blur-3xl" />
      <div className="absolute bottom-[-10rem] right-[-8rem] size-[24rem] rounded-full bg-[#4a35ff]/14 blur-3xl" />

      <section className="relative mx-auto flex min-h-[calc(100svh-4rem)] w-full max-w-6xl items-center justify-center">
        <div className="hidden h-[520px] w-[520px] rounded-3xl border border-white/10 bg-[#15151a]/70 p-8 shadow-2xl shadow-black/40 lg:absolute lg:right-0 lg:block">
          <div className="mb-7 flex gap-3">
            <span className="size-3 rounded-full bg-[#6b474f]" />
            <span className="size-3 rounded-full bg-[#6a563f]" />
            <span className="size-3 rounded-full bg-[#47475f]" />
          </div>
          <div className="mb-6 h-4 w-4/5 rounded-full bg-white/[0.03]" />
          <div className="mb-8 h-4 w-3/5 rounded-full bg-white/[0.025]" />
          <div className="grid grid-cols-3 gap-5">
            <div className="h-36 rounded-lg border border-white/10 bg-[#17181d]" />
            <div className="h-36 rounded-lg border border-[#2d2351]/70 bg-[#14111f]" />
            <div className="h-36 rounded-lg border border-[#4e3827]/70 bg-[#1d1716]" />
          </div>
          <div className="mt-8 h-40 rounded-xl bg-white/[0.025]" />
          <div className="mt-5 h-4 rounded-full bg-white/[0.025]" />
        </div>

        <div className="w-full max-w-[460px] lg:-translate-x-24">
          <div className="mb-8 text-center">
            <div className="mx-auto mb-5 flex size-14 items-center justify-center rounded-xl bg-[#7c76ff] shadow-xl shadow-[#7c76ff]/20">
              <Zap className="size-7 text-[#17164a]" fill="currentColor" />
            </div>
            <h1 className="text-3xl font-semibold tracking-tight text-[#f3f1f7]">
              ProjectSun
            </h1>
            <p className="mt-2 text-base text-[#cfccd8]">
              Productivity for technical teams
            </p>
          </div>

          <form
            onSubmit={handleSubmit}
            className="rounded-2xl border border-[#4b4b63] bg-[#1c1b20]/95 p-5 shadow-2xl shadow-black/35 backdrop-blur sm:p-8"
          >
            <div className="space-y-5">
              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-sm font-medium text-[#dedbea]"
                >
                  Email
                </label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="name@company.com"
                  autoComplete="email"
                  required
                  className="h-12 border-[#565469] bg-[#232228] px-4 text-[#f4f2f8] placeholder:text-[#878492] focus-visible:border-[#aaa6ff] focus-visible:ring-[#aaa6ff]/25"
                />
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between gap-4">
                  <label
                    htmlFor="password"
                    className="block text-sm font-medium text-[#dedbea]"
                  >
                    Password
                  </label>
                  <Link
                    href="/forgot-password"
                    className="text-sm font-medium text-[#c9c6ff] hover:text-white"
                  >
                    Forgot password?
                  </Link>
                </div>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(event) =>
                      setPassword(event.target.value)
                    }
                    placeholder="••••••••"
                    autoComplete="current-password"
                    required
                    className="h-12 border-[#565469] bg-[#232228] px-4 pr-12 text-[#f4f2f8] placeholder:text-[#878492] focus-visible:border-[#aaa6ff] focus-visible:ring-[#aaa6ff]/25"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((value) => !value)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-[#c8c5d4] transition-colors hover:text-white"
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                  >
                    {showPassword ? (
                      <EyeOff className="size-5" />
                    ) : (
                      <Eye className="size-5" />
                    )}
                  </button>
                </div>
              </div>
            </div>

            {error ? (
              <p className="mt-4 rounded-lg border border-red-400/20 bg-red-500/10 px-3 py-2 text-sm text-red-200">
                {error}
              </p>
            ) : null}

            <Button
              type="submit"
              disabled={isLoading}
              className="mt-8 h-12 w-full bg-[#bbb8ff] text-base font-semibold text-[#090879] hover:bg-[#cfcdff]"
            >
              {isLoading ? "Signing in..." : "Sign In"}
            </Button>

            <div className="my-7 flex items-center gap-5">
              <div className="h-px flex-1 bg-[#4d4b5c]" />
              <span className="text-xs font-semibold tracking-[0.2em] text-[#d6d3df]">
                OR CONTINUE WITH
              </span>
              <div className="h-px flex-1 bg-[#4d4b5c]" />
            </div>

            <Button
              type="button"
              variant="outline"
              className="h-12 w-full border-[#565469] bg-[#363438] text-base text-[#f5f3f8] hover:bg-[#403e44] hover:text-white"
            >
              <span className="mr-2 text-xl font-bold text-[#4285f4]">
                G
              </span>
              Sign in with Google
            </Button>
          </form>

          <p className="mt-8 text-center text-sm text-[#d6d3df]">
            Don&apos;t have an account?{" "}
            <Link
              href="/register"
              className="font-semibold text-[#c9c6ff] hover:text-white"
            >
              Create an account
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
}
