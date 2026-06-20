"use client";

import { useEffect, useState } from "react";

import { Send } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";


type CommentData = {
  _id: string;

  message: string;

  createdAt: string;

  user: {
    name: string;
  };
};


type CommentsResponse = {

  success: boolean;

  comments?: CommentData[];

  comment?: CommentData;

  message?: string;

};


type TaskCommentsProps = {

  taskId: string;

};


function initials(name:string){

return name
.split(" ")
.map((item)=>item[0])
.join("")
.slice(0,2)
.toUpperCase();

}



export function TaskComments({
taskId,
}:TaskCommentsProps){


const [comments,setComments] =
useState<CommentData[]>([]);


const [message,setMessage] =
useState("");


const [loading,setLoading] =
useState(false);



useEffect(()=>{


async function loadComments(){

const response =
await fetch(
`/api/tasks/${taskId}/comments`
);


const data =
(await response.json()) as CommentsResponse;


if(data.success){

setComments(
data.comments || []
);

}


}


void loadComments();


},[taskId]);




async function handleSubmit(){
    if(!message.trim()) return;
    setLoading(true);
    try{


const response =
await fetch(
`/api/tasks/${taskId}/comments`,
{
method:"POST",

headers:{
"Content-Type":"application/json",
},

body:JSON.stringify({
message,
}),

}
);


const data =
(await response.json()) as CommentsResponse;


if(
data.success &&
data.comment
){

setComments((current)=>[
data.comment!,
...current,
]);


setMessage("");

}


}
finally{

setLoading(false);

}


}



return (

<div className="space-y-4">


<h3 className="
text-sm
font-semibold
text-[#f4f2f8]
">
Comments
</h3>



<div className="flex gap-2">


<Input

value={message}

onChange={(e)=>
setMessage(e.target.value)
}

placeholder="Write a comment..."

className="
border-[#4d4b5c]
bg-[#242329]
text-white
"

/>


<Button type="button" onClick={handleSubmit} disabled={loading} className="bg-[#aaa6ff] text-[#11105b] hover:bg-[#c2bfff]">

<Send className="size-4"/>

</Button>


</div>




<div className="space-y-3">


{comments.map((comment)=>(


<div

key={comment._id}

className="
rounded-xl
border
border-[#4d4b5c]
bg-[#242329]
p-3
"

>


<div className="flex gap-3">


<div className="
flex
size-8
items-center
justify-center
rounded-full
bg-[#302d59]
text-xs
text-[#c9c6ff]
">

{initials(comment.user.name)}

</div>



<div>


<p className="
text-sm
font-medium
text-white
">

{comment.user.name}

</p>



<p className="
mt-1
text-sm
text-[#aaa7b6]
">

{comment.message}

</p>


</div>


</div>


</div>


))}


{comments.length === 0 ? (

<p className="
text-sm
text-[#858290]
">

No comments yet.

</p>

):null}


</div>


</div>

);

}