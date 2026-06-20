"use client";

import { useEffect, useState } from "react";
import {
  Mail,
  Shield,
  User,
} from "lucide-react";

import type { CurrentUser } from "@/types/user";

type MeResponse = {
  success: boolean;
  user?: CurrentUser;
};


function initials(name?: string) {
  if (!name) return "PS";

  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}


export function SettingsView() {

  const [user,setUser] =
    useState<CurrentUser | null>(null);

  const [loading,setLoading] =
    useState(true);

  const [error,setError] =
    useState("");


  useEffect(()=>{

    async function loadUser(){

      try{

        const response =
          await fetch("/api/auth/me");


        const data =
          (await response.json()) as MeResponse;


        if(!response.ok || !data.success){

          setError(
            "Unable to load profile"
          );

          return;

        }


        setUser(data.user || null);


      }catch{

        setError(
          "Something went wrong"
        );


      }finally{

        setLoading(false);

      }

    }


    void loadUser();


  },[]);



  if(loading){

    return (

      <div className="text-[#aaa7b6]">

        Loading settings...

      </div>

    );

  }



  if(error){

    return (

      <div className="text-red-300">

        {error}

      </div>

    );

  }



  return (

    <div className="mx-auto w-full max-w-[1000px]">


      <div>

        <h1 className="text-4xl font-semibold tracking-tight text-[#f4f2f8]">

          Settings

        </h1>


        <p className="mt-2 text-[#aaa7b6]">

          Manage your ProjectSun account preferences.

        </p>


      </div>




      <div className="mt-10 rounded-2xl border border-[#4d4b5c] bg-[#1a191d] p-8 shadow-xl shadow-black/20">


        <div className="flex flex-col gap-6 sm:flex-row sm:items-center">


          <div className="flex size-24 items-center justify-center rounded-full border border-[#4e4c5e] bg-[#302d59] text-3xl font-semibold text-[#c9c6ff]">


            {initials(user?.name)}


          </div>



          <div>


            <h2 className="text-2xl font-semibold text-white">

              {user?.name}

            </h2>


            <p className="mt-2 text-[#aaa7b6]">

              ProjectSun workspace member

            </p>


          </div>


        </div>



        <div className="mt-10 grid gap-5 md:grid-cols-3">


          <div className="rounded-xl border border-[#403e48] bg-[#222127] p-5">


            <User className="mb-4 size-6 text-[#aaa6ff]" />


            <p className="text-sm text-[#aaa7b6]">

              Name

            </p>


            <p className="mt-1 font-semibold text-white">

              {user?.name}

            </p>


          </div>




          <div className="rounded-xl border border-[#403e48] bg-[#222127] p-5">


            <Mail className="mb-4 size-6 text-[#aaa6ff]" />


            <p className="text-sm text-[#aaa7b6]">

              Email

            </p>


            <p className="mt-1 break-all font-semibold text-white">

              {user?.email}

            </p>


          </div>




          <div className="rounded-xl border border-[#403e48] bg-[#222127] p-5">


            <Shield className="mb-4 size-6 text-[#aaa6ff]" />


            <p className="text-sm text-[#aaa7b6]">

              Role

            </p>


            <p className="mt-1 capitalize font-semibold text-white">

              {user?.role}

            </p>


          </div>



        </div>



      </div>


    </div>

  );

}