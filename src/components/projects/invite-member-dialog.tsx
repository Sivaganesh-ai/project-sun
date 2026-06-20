"use client";

import { FormEvent, useState } from "react";
import { UserPlus } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import type { ProjectData } from "@/types/project";


type InviteMemberDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  project: ProjectData;
  onUpdated: (project: ProjectData) => void;
};


type InviteResponse = {
  success: boolean;
  message?: string;
  project?: ProjectData;
};


export function InviteMemberDialog({
  open,
  onOpenChange,
  project,
  onUpdated,
}: InviteMemberDialogProps) {

  const [email, setEmail] =
    useState("");

  const [error, setError] =
    useState("");

  const [isLoading, setIsLoading] =
    useState(false);



  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {

    event.preventDefault();

    setError("");
    setIsLoading(true);


    try {

      const response =
        await fetch(
          `/api/projects/${project._id}/members`,
          {
            method:"POST",
            headers:{
              "Content-Type":"application/json",
            },
            body:JSON.stringify({
              email,
            }),
          }
        );


      const data =
        (await response.json()) as InviteResponse;



      if (
        !response.ok ||
        !data.success ||
        !data.project
      ) {

        setError(
          data.message ||
          "Failed to invite member"
        );

        return;

      }



      onUpdated(data.project);

      setEmail("");

      onOpenChange(false);


    } catch {

      setError(
        "Something went wrong. Please try again."
      );


    } finally {

      setIsLoading(false);

    }

  }



  return (

    <Dialog
      open={open}
      onOpenChange={onOpenChange}
    >

      <DialogContent
        className="
        border
        border-[#4d4b5c]
        bg-[#1b1a1f]
        text-white
        sm:max-w-md
        "
      >

        <DialogHeader>

          <DialogTitle
          className="flex items-center gap-2 text-xl"
          >

            <UserPlus className="size-5 text-[#aaa6ff]" />

            Invite Member

          </DialogTitle>


          <DialogDescription
          className="text-[#aaa7b6]"
          >

            Add a teammate using their registered email.

          </DialogDescription>


        </DialogHeader>



        <form
          onSubmit={handleSubmit}
          className="space-y-5"
        >


          <Input

            type="email"

            value={email}

            onChange={(e)=>
              setEmail(e.target.value)
            }

            placeholder="member@example.com"

            className="
            h-11
            border-[#4d4b5c]
            bg-[#242329]
            text-[#f4f2f8]
            placeholder:text-[#858290]
            "

            required

          />



          {error ? (

            <p
            className="
            rounded-lg
            border
            border-red-400/20
            bg-red-500/10
            px-3
            py-2
            text-sm
            text-red-200
            "
            >

              {error}

            </p>

          ) : null}



          <DialogFooter
          className="
          border-[#383640]
          bg-[#17161a]
          "
          >

            <Button

              type="button"

              variant="outline"

              onClick={() =>
                onOpenChange(false)
              }

              className="
              border-[#4d4b5c]
              bg-transparent
              "

            >

              Cancel

            </Button>



            <Button

              disabled={isLoading}

              className="
              bg-[#aaa6ff]
              text-[#11105b]
              hover:bg-[#c2bfff]
              "

            >

              {isLoading
                ? "Inviting..."
                : "Invite"}

            </Button>


          </DialogFooter>


        </form>


      </DialogContent>

    </Dialog>

  );

}