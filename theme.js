(()=>{
 const button=document.getElementById("theme");
 let dark=false;
 try{dark=localStorage.getItem("metrilite.theme")==="dark"}catch{}
 function show(){
 document.body.classList.toggle("dark",dark);
 button.textContent=dark?"☀":"☾";
 button.setAttribute("aria-pressed",String(dark));
 }
 button.onclick=()=>{dark=!dark;show();try{localStorage.setItem("metrilite.theme",dark?"dark":"light")}catch{}};
 show();
})();
