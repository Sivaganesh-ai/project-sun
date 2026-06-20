"use client";

import { FormEvent, useState } from "react";
import { Trash2 } from "lucide-react";

import { TaskComments } from "@/components/projects/task-comments";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

import { Button } from "@/components/ui/button";

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetFooter,
} from "@/components/ui/sheet";

import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

import type {
  TaskData,
  TaskPriority,
  TaskStatus,
  UserSummary,
} from "@/types/project";


type EditTaskDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  task: TaskData | null;
  members: UserSummary[];
  onUpdated: (task: TaskData) => void;
  onDeleted: (taskId: string) => void;
};


type TaskResponse = {
  success: boolean;
  message?: string;
  task?: TaskData;
};


type TaskEditFormProps = {
  task: TaskData;
  members: UserSummary[];
  onOpenChange: (open: boolean) => void;
  onUpdated: (task: TaskData) => void;
  onDeleted: (taskId: string) => void;
};


const fieldClassName =
  "h-11 border-[#4d4b5c] bg-[#242329] text-[#f4f2f8] placeholder:text-[#858290] focus-visible:border-[#aaa6ff] focus-visible:ring-[#aaa6ff]/25";


function TaskEditForm({
  task,
  members,
  onOpenChange,
  onUpdated,
  onDeleted,
}: TaskEditFormProps) {


const [title,setTitle]=useState(task.title);
const [description,setDescription]=useState(task.description);
const [status,setStatus]=useState<TaskStatus>(task.status);
const [priority,setPriority]=useState<TaskPriority>(task.priority);

const [assigneeId,setAssigneeId]=
useState(task.assignee?._id ?? "");

const [dueDate,setDueDate]=
useState(task.dueDate ? task.dueDate.slice(0,10) : "");


const [error,setError]=useState("");
const [isLoading,setIsLoading]=useState(false);

const [deleteOpen,setDeleteOpen]=useState(false);
const [isDeleting,setIsDeleting]=useState(false);



async function handleSubmit(event:FormEvent<HTMLFormElement>){

event.preventDefault();

setError("");
setIsLoading(true);


try{

const response =
await fetch(`/api/tasks/${task._id}`,{
method:"PATCH",
headers:{
"Content-Type":"application/json",
},
body:JSON.stringify({
title,
description,
status,
priority,
assigneeId: assigneeId || null,
dueDate: dueDate || null,
}),
});


const data =
(await response.json()) as TaskResponse;


if(!response.ok || !data.success || !data.task){

setError(
data.message || "Failed to update task"
);

return;

}


onUpdated(data.task);
onOpenChange(false);


}catch{

setError(
"Something went wrong. Please try again."
);

}
finally{

setIsLoading(false);

}

}




async function handleDelete(){

setIsDeleting(true);


try{


const response =
await fetch(`/api/tasks/${task._id}`,{
method:"DELETE",
});


const data =
(await response.json()) as TaskResponse;


if(!response.ok || !data.success){

setError(
data.message || "Failed to delete task"
);

setDeleteOpen(false);
return;

}


onDeleted(task._id);

setDeleteOpen(false);
onOpenChange(false);



}catch{

setError(
"Something went wrong. Please try again."
);

setDeleteOpen(false);

}
finally{

setIsDeleting(false);

}

}



return (

<>

<form
onSubmit={handleSubmit}
className="
flex
min-h-[calc(100vh-90px)]
w-full
flex-col
px-6
"
>

<div
className="
flex-1
space-y-6
py-6
"
>


<div>

<label className="mb-2 block text-sm">
Title
</label>

<Input
value={title}
onChange={(e)=>setTitle(e.target.value)}
className={fieldClassName}
/>

</div>



<div>

<label className="mb-2 block text-sm">
Description
</label>


<Textarea
value={description}
onChange={(e)=>setDescription(e.target.value)}
className="
min-h-32
resize-none
border-[#4d4b5c]
bg-[#242329]
text-[#f4f2f8]
focus-visible:ring-[#aaa6ff]/25
"
/>

</div>




<div className="grid gap-4 sm:grid-cols-2">


<select
value={status}
onChange={(e)=>
setStatus(e.target.value as TaskStatus)
}
className={`${fieldClassName} rounded-lg px-3`}
>

<option value="todo">Todo</option>
<option value="in-progress">In Progress</option>
<option value="review">Review</option>
<option value="done">Done</option>

</select>


<select
value={priority}
onChange={(e)=>
setPriority(e.target.value as TaskPriority)
}
className={`${fieldClassName} rounded-lg px-3`}
>

<option value="low">Low</option>
<option value="medium">Medium</option>
<option value="high">High</option>

</select>


</div>



<div className="grid gap-4 sm:grid-cols-2">


<select
value={assigneeId}
onChange={(e)=>setAssigneeId(e.target.value)}
className={`${fieldClassName} rounded-lg px-3`}
>

<option value="">
Unassigned
</option>

{members.map(member=>(

<option
key={member._id}
value={member._id}
>
{member.name}
</option>

))}

</select>



<Input
type="date"
value={dueDate}
onChange={(e)=>setDueDate(e.target.value)}
className={fieldClassName}
/>


</div>


{error && (

<p className="
rounded-lg
bg-red-500/10
p-3
text-red-300
">
{error}
</p>

)}



<TaskComments taskId={task._id}/>


</div>



<SheetFooter
className="
sticky
bottom-0
mt-4
flex
flex-row
items-center
justify-between
gap-4
border-t
border-[#383640]
bg-[#1b1a1f]/95
py-5
backdrop-blur
"
>


<Button
type="button"
variant="outline"
onClick={()=>setDeleteOpen(true)}
className="
border-red-400/40
bg-red-500/10
text-red-300
hover:bg-red-500/20
hover:text-red-200
"
>

<Trash2 className="size-4"/>
Delete

</Button>



<Button
type="submit"
disabled={isLoading}
className="
min-w-40
bg-[#aaa6ff]
font-medium
text-[#11105b]
hover:bg-[#c2bfff]
hover:text-[#11105b]
"
>

{isLoading ? "Saving..." : "Save Changes"}

</Button>


</SheetFooter>


</form>



<AlertDialog
open={deleteOpen}
onOpenChange={setDeleteOpen}
>


<AlertDialogContent>

<AlertDialogHeader>

<AlertDialogTitle>
Delete task?
</AlertDialogTitle>


<AlertDialogDescription>
This action cannot be undone.
</AlertDialogDescription>


</AlertDialogHeader>


<AlertDialogFooter>


<AlertDialogCancel>
Cancel
</AlertDialogCancel>


<AlertDialogAction
onClick={(e)=>{
e.preventDefault();
void handleDelete();
}}
disabled={isDeleting}
>

{isDeleting ? "Deleting..." : "Delete"}

</AlertDialogAction>


</AlertDialogFooter>


</AlertDialogContent>


</AlertDialog>


</>

);

}





export function EditTaskDialog({
open,
onOpenChange,
task,
members,
onUpdated,
onDeleted,
}:EditTaskDialogProps){


return (

<Sheet
open={open}
onOpenChange={onOpenChange}
>


<SheetContent
side="right"
className="
flex
h-screen
w-full
overflow-y-auto
border-l
border-[#4d4b5c]
bg-[#1b1a1f]
p-0
text-white
sm:max-w-[620px]
lg:max-w-[700px]
xl:max-w-[760px]
"
>


<SheetHeader
className="
border-b
border-[#383640]
px-6
py-5
text-left
"
>

<SheetTitle
className="
text-xl
font-semibold
text-[#f4f2f8]
"
>
Edit Task
</SheetTitle>


<SheetDescription
className="
text-sm
text-[#aaa7b6]
"
>
Update task details, comments and progress.
</SheetDescription>


</SheetHeader>



{task && (

<TaskEditForm
key={task._id}
task={task}
members={members}
onOpenChange={onOpenChange}
onUpdated={onUpdated}
onDeleted={onDeleted}
/>

)}


</SheetContent>


</Sheet>

);

}