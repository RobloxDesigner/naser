
"use strict";
const $=id=>document.getElementById(id), key="naser.community.preview.v1";
const starter={
city:["Find one volunteer or community event","Check the organizer’s official page for dates and details","Ask a local business if it wants a free spotlight"],
page:["Write a one-line bio that says what you do","Check your three main links on your phone","Share your NASER link in one place and note what gets clicks"],
start:["Write down who you help and what problem you solve","Talk to three potential customers before spending money","Draft one simple offer and a basic cost estimate"],
grow:["Pick one goal to track this month","Ask two customers what made them choose you","Test one local promotion and compare inquiries before and after"]};
const hints={city:"Find an organizer or business and choose one thing you can do this week.",page:"Make your page clear, check it on mobile, then share it.",start:"Find out what customers want before you spend money.",grow:"Run one small experiment and record what changes."};
let state={city:"",track:"city",tasks:[]};
try {
  const item=localStorage.getItem(key);
  if(item!==null)state=validate(item);
}catch{
  $("status").textContent="Could not read saved data. Restore a backup before editing.";
  for(const el of document.querySelectorAll(".layout input,.layout button,.layout select"))el.disabled=true;
}
function save(message){try{localStorage.setItem(key,JSON.stringify(state));$("status").textContent=message+" Saved in this browser."}catch{$("status").textContent=message+" This browser isn’t saving changes."}}
function render(){
 $("city").value=state.city;$("track").value=state.track;$("track-hint").textContent=hints[state.track];$("page-help").hidden=state.track!=="page";
 $("city-hint").textContent=state.city?"Pick one business in "+state.city+", verify its official website, and ask before you feature it.":"Pick one business, verify its official website, and ask before you feature it on your page.";
 const list=$("tasks");list.replaceChildren();
 state.tasks.forEach((task,i)=>{const li=document.createElement("li");li.className="task";const ck=document.createElement("input");ck.type="checkbox";ck.id="step-"+i;ck.checked=task.done;const label=document.createElement("label");label.htmlFor=ck.id;label.textContent=task.text;const remove=document.createElement("button");remove.type="button";remove.className="secondary";remove.textContent="Remove";remove.setAttribute("aria-label","Remove "+task.text);ck.addEventListener("change",()=>{task.done=ck.checked;save("Progress updated.");progress()});remove.addEventListener("click",()=>{state.tasks.splice(i,1);save("Task removed.");render();$("task").focus()});li.append(ck,label,remove);list.append(li)});
 progress();
}
function progress(){const done=state.tasks.filter(t=>t.done).length,total=state.tasks.length;$("progress").max=Math.max(1,total);$("progress").value=done;$("progress-label").textContent=total?done+" of "+total+" complete":"No tasks yet. Add starter steps or make your own."}
function add(items){let added=0;for(const raw of items){const text=raw.trim();if(text&&state.tasks.length<50&&!state.tasks.some(t=>t.text.toLowerCase()===text.toLowerCase())){state.tasks.push({text,done:false});added++}}save(added?added+(added===1?" task added.":" tasks added."):(state.tasks.length>=50?"Your checklist is full.":"No new tasks to add."));render()}
$("city-form").addEventListener("submit",e=>{e.preventDefault();state.city=$("city").value.trim();save(state.city?"City updated.":"City cleared.");render()});
$("track").addEventListener("change",()=>{state.track=$("track").value;save("Focus updated.");render()});
$("starter").addEventListener("click",()=>add(starter[state.track]));
$("local-step").addEventListener("click",()=>add(["Ask a local business"+(state.city?" in "+state.city:"")+" if it wants a free spotlight"]));
$("task-form").addEventListener("submit",e=>{e.preventDefault();const text=$("task").value;if(text.trim()){add([text]);$("task").value=""}});
render();