"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  CircleHelp,
  FolderKanban,
  Home,
  ListChecks,
  LogOut,
  Plus,
  Settings,
  Users,
} from "lucide-react";

import { Button } from "@/components/ui/button";

const navigation = [
  { name: "Home", href: "/dashboard", icon: Home },
  { name: "Projects", href: "/projects", icon: FolderKanban },
  { name: "Tasks", href: "/tasks", icon: ListChecks },
  { name: "Team", href: "/team", icon: Users },
  { name: "Settings", href: "/settings", icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [isSigningOut, setIsSigningOut] = useState(false);

  const isActive = (href: string) =>
    pathname === href || (href !== "/dashboard" && pathname.startsWith(`${href}/`));

  async function handleSignOut() {
    setIsSigningOut(true);

    try {
      await fetch("/api/auth/logout", {
        method: "POST",
      });
    } finally {
      router.push("/login");
      router.refresh();
      setIsSigningOut(false);
    }
  }

  return (
    <aside className="fixed inset-x-0 top-0 z-40 flex border-b border-white/15 bg-[#19191c] text-[#d7d5df] md:inset-y-0 md:right-auto md:w-64 md:flex-col md:border-b-0 md:border-r">
      <div className="flex shrink-0 items-center px-5 py-4 md:h-24 md:items-start md:px-7 md:py-8">
        <Link href="/dashboard" className="group">
          <span className="block text-xl font-semibold tracking-tight text-[#c9c5ff] md:text-2xl">
            ProjectSun
          </span>
          <span className="mt-1 hidden text-sm tracking-wide text-[#aaa7b2] md:block">
            Productivity Workspace
          </span>
        </Link>
      </div>

      <nav
        aria-label="Main navigation"
        className="flex min-w-0 flex-1 items-center gap-1 overflow-x-auto px-2 py-2 md:block md:space-y-2 md:overflow-visible md:px-5 md:py-0"
      >
        {navigation.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={`flex shrink-0 items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors md:px-5 md:py-2 md:text-base ${
                active
                  ? "bg-[#3d27d9] text-[#c9c5ff] shadow-[inset_2px_0_0_#c2beff]"
                  : "text-[#d0ced8] hover:bg-white/5 hover:text-white"
              }`}
            >
              <Icon className="size-5" strokeWidth={1.8} />
              <span>{item.name}</span>
            </Link>
          );
        })}
      </nav>

      <div className="hidden mt-auto border-t border-white/15 px-5 py-7 md:block">
        <Button
          asChild
          className="mb-6 w-full bg-[#b8b5ff] text-[#141348] hover:bg-[#cac8ff]"
        >
          <Link href="/projects?new=1">
            <Plus className="size-4" />
            New Project
          </Link>
        </Button>

        <div className="space-y-1">
          <Button
            asChild
            variant="ghost"
            className="w-full justify-start gap-4 text-[#d0ced8] hover:bg-white/5 hover:text-white"
          >
            <Link href="/help">
              <CircleHelp className="size-6" strokeWidth={1.8} />
              Help
            </Link>
          </Button>

          <Button
            type="button"
            variant="ghost"
            onClick={handleSignOut}
            disabled={isSigningOut}
            className="w-full justify-start gap-4 text-[#d0ced8] hover:bg-white/5 hover:text-white"
          >
            <LogOut className="size-6" strokeWidth={1.8} />
            {isSigningOut ? "Signing Out..." : "Sign Out"}
          </Button>
        </div>
      </div>
    </aside>
  );
}
