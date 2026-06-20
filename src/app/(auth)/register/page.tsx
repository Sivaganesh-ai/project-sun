"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import {
  ArrowRight,
  Eye,
  EyeOff,
  Lock,
  Mail,
  Rocket,
  User,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type AuthResponse = {
  success: boolean;
  message?: string;
};

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (password.length < 8) {
      setError("Password must be at least 8 characters");
      return;
    }

    setIsLoading(true);

    try {
      const registerResponse = await fetch("/api/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ name, email, password }),
      });

      const registerData =
        (await registerResponse.json()) as AuthResponse;

      if (!registerResponse.ok || !registerData.success) {
        setError(registerData.message || "Register failed");
        return;
      }

      const loginResponse = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      if (!loginResponse.ok) {
        router.push("/login");
        return;
      }

      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <main className="relative min-h-svh overflow-hidden bg-[#101012] px-4 py-8 text-white sm:px-6 lg:px-8">
      <div className="absolute left-1/2 top-[-18rem] size-[30rem] -translate-x-1/2 rounded-full bg-[#7c76ff]/8 blur-3xl" />
      <div className="absolute bottom-[-18rem] left-1/2 size-[32rem] -translate-x-1/2 rounded-full bg-[#4a35ff]/10 blur-3xl" />

      <section className="relative mx-auto flex min-h-[calc(100svh-4rem)] w-full max-w-[520px] flex-col justify-center">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-5 flex size-14 items-center justify-center rounded-xl bg-[#7c76ff] shadow-xl shadow-[#7c76ff]/20">
            <Rocket className="size-7 text-[#17164a]" />
          </div>
          <h1 className="text-3xl font-semibold tracking-tight text-[#f3f1f7] sm:text-4xl">
            ProjectSun
          </h1>
          <p className="mt-2 text-base text-[#cfccd8]">
            Productivity for technical teams
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-white/10 bg-[#1a191d]/95 p-5 shadow-2xl shadow-black/35 backdrop-blur sm:p-8"
        >
          <div className="space-y-6">
            <div>
              <label
                htmlFor="name"
                className="mb-2 block text-sm font-medium text-[#dedbea]"
              >
                Full Name
              </label>
              <div className="relative">
                <User className="absolute left-4 top-1/2 size-5 -translate-y-1/2 text-[#c8c5d4]" />
                <Input
                  id="name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="John Doe"
                  autoComplete="name"
                  required
                  className="h-14 border-[#565469] bg-[#363438] pl-14 pr-4 text-base text-[#f4f2f8] placeholder:text-[#5f5d6e] focus-visible:border-[#aaa6ff] focus-visible:ring-[#aaa6ff]/25"
                />
              </div>
            </div>

            <div>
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
                  className="h-14 border-[#565469] bg-[#363438] pl-14 pr-4 text-base text-[#f4f2f8] placeholder:text-[#5f5d6e] focus-visible:border-[#aaa6ff] focus-visible:ring-[#aaa6ff]/25"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="password"
                className="mb-2 block text-sm font-medium text-[#dedbea]"
              >
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 size-5 -translate-y-1/2 text-[#c8c5d4]" />
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(event) =>
                    setPassword(event.target.value)
                  }
                  placeholder="••••••••"
                  autoComplete="new-password"
                  required
                  minLength={8}
                  className="h-14 border-[#565469] bg-[#363438] pl-14 pr-12 text-base text-[#f4f2f8] placeholder:text-[#5f5d6e] focus-visible:border-[#aaa6ff] focus-visible:ring-[#aaa6ff]/25"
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
              <p className="mt-2 text-sm text-[#aaa7b6]">
                Must be at least 8 characters long.
              </p>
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
            className="mt-8 h-14 w-full bg-[#bbb8ff] text-lg font-semibold text-[#090879] hover:bg-[#cfcdff]"
          >
            {isLoading ? "Creating account..." : "Create Account"}
            {!isLoading ? <ArrowRight className="ml-2 size-5" /> : null}
          </Button>

          <div className="my-7 flex items-center gap-5">
            <div className="h-px flex-1 bg-[#32303a]" />
            <span className="text-xs font-semibold tracking-[0.2em] text-[#d6d3df]">
              OR CONTINUE WITH
            </span>
            <div className="h-px flex-1 bg-[#32303a]" />
          </div>

          <Button
            type="button"
            variant="outline"
            className="h-14 w-full border-[#565469] bg-transparent text-base text-[#f5f3f8] hover:bg-[#25242a] hover:text-white"
          >
            <span className="mr-2 text-xl font-bold text-[#4285f4]">
              G
            </span>
            Sign up with Google
          </Button>
        </form>

        <p className="mt-8 text-center text-base text-[#d6d3df]">
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-semibold text-[#c9c6ff] hover:text-white"
          >
            Sign In
          </Link>
        </p>

        <p className="mx-auto mt-9 max-w-md text-center text-xs leading-6 text-[#aaa7b6]">
          By clicking &quot;Create Account&quot;, you agree to
          ProjectSun&apos;s{" "}
          <Link href="#" className="underline hover:text-white">
            Terms of Service
          </Link>{" "}
          and{" "}
          <Link href="#" className="underline hover:text-white">
            Privacy Policy
          </Link>
          .
        </p>
      </section>
    </main>
  );
}
