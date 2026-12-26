const $=s=>document.querySelector(s);
const menu=o=>{document.body.classList.toggle('open',o);$('#mb').setAttribute('aria-expanded',o);$('#mb').textContent=o?'Close':'Menu'};
$('#mb').onclick=()=>menu(!document.body.classList.contains('open'));document.querySelectorAll('#menu a').forEach(a=>a.addEventListener('click',()=>menu(false)));addEventListener('keydown',e=>e.key==='Escape'&&menu(false));
$('#news').onsubmit=e=>{e.preventDefault();$('#msg').textContent='Concept only. This connects to the farm’s mailing list once the owner picks one. Nothing was sent.'};
