"use client";

import { useCallback, useEffect, useState } from "react";
import { Shield, UserPlus, Users } from "lucide-react";

import { Button } from "@/components/ui/button";

type TeamMember = {
    _id: string;
    name: string;
    email: string;
    role: string;
    projects: number;
    tasks: number;
    status: string;
};

type TeamResponse = {
    success: boolean;
    members?: TeamMember[];
    message?: string;
};

function initials(name: string) {
    return name
        .split(" ")
        .map((part) => part[0])
        .join("")
        .slice(0, 2)
        .toUpperCase();
}

function roleStyle(role: string) {
    if (role === "admin") {
        return "bg-[#aaa6ff] text-[#11105b]";
    }

    return "bg-[#343238] text-[#d9d6e4]";
}

export function TeamView() {
    const [members, setMembers] = useState<TeamMember[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const loadMembers = useCallback(async () => {
        setLoading(true);
        setError("");

        try {
            const response = await fetch("/api/team");

            const data = (await response.json()) as TeamResponse;

            if (!response.ok || !data.success) {
                setError(data.message || "Failed to load team");
                return;
            }

            setMembers(data.members || []);
        } catch {
            setError("Unable to load team members");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        const controller = new AbortController();

        async function fetchMembers() {
            await loadMembers();
        }

        void fetchMembers();

        return () => {
            controller.abort();
        };
    }, [loadMembers]);

    return (
        <div className="mx-auto w-full max-w-[1440px] overflow-hidden px-4 sm:px-6 lg:px-0">

            {/* Header */}
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                    <h1 className="text-3xl font-semibold tracking-tight text-[#f4f2f8] sm:text-4xl">
                        Team Members
                    </h1>

                    <p className="mt-2 text-[#aaa7b6]">
                        Manage your workspace collaborators and permissions.
                    </p>
                </div>

                <Button className="h-12 w-full bg-[#aaa6ff] px-5 text-[#11105b] hover:bg-[#c2bfff] sm:w-auto">
                    <UserPlus className="size-5" />
                    Invite Member
                </Button>
            </div>


            {/* Error */}
            {error ? (
                <div className="mt-8 rounded-xl border border-red-400/20 bg-red-500/10 p-4 text-red-200">
                    {error}

                    <Button
                        variant="ghost"
                        onClick={() => void loadMembers()}
                        className="ml-3"
                    >
                        Retry
                    </Button>
                </div>
            ) : null}


            {/* Loading */}
            {loading ? (
                <div className="mt-8 space-y-4">
                    {Array.from({ length: 5 }).map((_, index) => (
                        <div
                            key={index}
                            className="h-20 animate-pulse rounded-xl border border-white/10 bg-white/[0.035]"
                        />
                    ))}
                </div>
            ) : null}


            {/* Table */}
            {!loading && !error ? (
                <div className="mt-8 overflow-hidden rounded-2xl border border-[#4d4b5c] bg-[#1a191d]">

                    <div className="hidden grid-cols-5 border-b border-[#4d4b5c] px-5 py-4 text-xs font-semibold uppercase tracking-wide text-[#aaa7b6] lg:grid">
                        <span>Name</span>
                        <span>Role</span>
                        <span>Status</span>
                        <span>Projects</span>
                        <span>Tasks</span>
                    </div>


                    {members.map((member) => (
                        <div
                            key={member._id}
                            className="grid gap-5 border-b border-[#343238] px-5 py-5 transition last:border-0 hover:bg-white/[0.03] lg:grid-cols-5 lg:items-center"
                        >

                            <div className="flex min-w-0 items-center gap-4">
                                <div className="flex size-11 items-center justify-center rounded-full border border-[#4d4b5c] bg-[#302d59] text-sm font-semibold text-[#c9c6ff]">
                                    {initials(member.name)}
                                </div>

                                <div className="min-w-0">
                                    <h3 className="font-semibold text-[#f4f2f8]">
                                        {member.name}
                                    </h3>

                                    <p className="truncate text-sm text-[#aaa7b6]">
                                        {member.email}
                                    </p>
                                </div>
                            </div>


                            <div className="min-w-0">
                                <span
                                    className={`rounded-md px-3 py-1 text-xs font-medium capitalize ${roleStyle(
                                        member.role
                                    )}`}
                                >
                                    {member.role}
                                </span>
                            </div>


                            <div className="flex items-center gap-2 text-[#d9d6e4]">
                                <span className="size-2 rounded-full bg-emerald-400" />
                                {member.status}
                            </div>


                            <p className="text-sm text-[#d9d6e4]">
                                <span className="text-[#aaa7b6] lg:hidden">Projects: </span>
                                {member.projects} Projects
                            </p>


                            <p className="text-sm text-[#d9d6e4]">
                                <span className="text-[#aaa7b6] lg:hidden">Tasks: </span>
                                {member.tasks} Tasks
                            </p>

                        </div>
                    ))}

                </div>
            ) : null}


            {/* Bottom cards */}
            <div className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">

                <div className="rounded-2xl border border-[#4d4b5c] bg-[#1a191d] p-6">
                    <Shield className="size-6 text-[#aaa6ff]" />

                    <h2 className="mt-5 text-xl font-semibold text-white">
                        Security Audit
                    </h2>

                    <p className="mt-3 text-[#aaa7b6]">
                        Workspace members and permissions are protected.
                    </p>
                </div>


                <div className="rounded-2xl border border-[#4d4b5c] bg-[#1a191d] p-6">
                    <Users className="size-6 text-[#aaa6ff]" />

                    <h2 className="mt-5 text-xl font-semibold text-white">
                        Team Growth
                    </h2>

                    <p className="mt-3 text-[#aaa7b6]">
                        Track your workspace collaboration.
                    </p>
                </div>


                <div className="rounded-2xl border border-[#4d4b5c] bg-[#1a191d] p-6">
                    <Users className="size-6 text-[#aaa6ff]" />

                    <h2 className="mt-5 text-xl font-semibold text-white">
                        Role Allocation
                    </h2>

                    <p className="mt-3 text-[#aaa7b6]">
                        Manage admins and members.
                    </p>
                </div>

            </div>

        </div>
    );
}