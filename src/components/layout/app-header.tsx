"use client";

import { useEffect, useState } from "react";
import { Bell, CircleHelp, Search } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { CurrentUser } from "@/types/user";

type MeResponse = {
  success: boolean;
  user?: CurrentUser;
};

function getInitials(name?: string) {
  if (!name) return "PS";

  return name
    .split(" ")
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export function AppHeader() {
  const [user, setUser] =
    useState<CurrentUser | null>(null);

  const [isLoadingUser, setIsLoadingUser] =
    useState(true);


  useEffect(() => {
    async function fetchUser() {
      try {
        const response =
          await fetch("/api/auth/me");

        const data =
          (await response.json()) as MeResponse;

        if (response.ok && data.success) {
          setUser(data.user || null);
        }

      } catch {
        // ignore
      } finally {
        setIsLoadingUser(false);
      }
    }

    void fetchUser();
  }, []);


  return (
    <header className="sticky top-0 z-30 hidden h-20 items-center justify-between border-b border-white/15 bg-[#101012]/95 px-6 backdrop-blur md:flex">
      <div className="relative w-full max-w-md">
        <Search className="absolute left-4 top-1/2 size-5 -translate-y-1/2 text-[#c9c6d8]" />
        <Input
          aria-label="Search projects and tasks"
          placeholder="Search tasks, projects..."
          className="h-10 rounded-full border-[#4e4c5e] bg-[#1b1a1f] pl-12 text-[#efedf4] placeholder:text-[#858290]"
        />
      </div>

      <div className="ml-6 flex items-center gap-3 text-[#d9d6e2]">
        <Button variant="ghost" size="icon" aria-label="Notifications">
          <Bell className="size-5" />
        </Button>
        <Button variant="ghost" size="icon" aria-label="Help">
          <CircleHelp className="size-5" />
        </Button>
        <div className="mx-2 h-8 w-px bg-white/15" />
        <Button variant="ghost" className="px-3 text-[#dedbe7]">
          Support
        </Button>
        <Button className="h-9 bg-[#8c87ff] px-5 text-[#11105b] hover:bg-[#aaa6ff]">
          Invite
        </Button>
        <div className="hidden text-right lg:block">
          <p className="text-sm font-semibold text-white">
            {isLoadingUser
              ? "Loading..."
              : user?.name || "ProjectSun"}
          </p>

          <p className="text-xs capitalize text-[#aaa7b6]">
            {isLoadingUser
              ? ""
              : user?.role || "member"}
          </p>
        </div>

        <div className="ml-1 flex size-9 items-center justify-center rounded-full border border-[#4e4c5e] bg-[#222127] text-xs font-semibold text-[#c9c6ff]">
          {isLoadingUser
            ? "..."
            : getInitials(user?.name)}
        </div>
      </div>
    </header>
  );
}
