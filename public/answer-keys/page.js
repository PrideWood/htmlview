document.getElementById('print').addEventListener('click',()=>window.print());
function revealTarget(){const target=document.getElementById(location.hash.slice(1));if(target?.tagName==='DETAILS')target.open=true;}
window.addEventListener('hashchange',revealTarget);revealTarget();
