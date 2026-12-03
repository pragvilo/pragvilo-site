document.querySelectorAll('[data-walk]').forEach(walk=>{
 const select=walk.querySelector('select'), routes=[...walk.querySelectorAll('.branch')];
 const key='cms:pas-a-pas:v2:'+location.pathname;
 let state={route:'',positions:{}};
 try{const saved=JSON.parse(sessionStorage.getItem(key));if(saved&&saved.positions&&routes.some(r=>r.dataset.route===saved.route))state=saved}catch{}
 const store=()=>{try{sessionStorage.setItem(key,JSON.stringify(state))}catch{}};
 const show=(focus=false)=>{
  walk.querySelector('.idle').hidden=select.value!=='';
  routes.forEach(route=>{
   const id=route.dataset.route;route.hidden=select.value!==id;
   const steps=[...route.querySelectorAll('.instruction,.complete')];
   const active=steps.find(s=>(s.dataset.step||'done')===state.positions[id])||steps[0];
   steps.forEach(s=>s.hidden=s!==active);if(focus&&!route.hidden)active.querySelector('h2').focus();
  });
 };
 walk.classList.add('interactive');select.value=state.route;
 select.addEventListener('change',()=>{state.route=select.value;store();show(true)});
 walk.addEventListener('click',e=>{
  const btn=e.target.closest('button');if(!btn)return;if(btn.matches('[data-print]'))return window.print();
  const route=btn.closest('.branch');if(!route)return;
  const steps=[...route.querySelectorAll('.instruction,.complete')],i=steps.findIndex(s=>!s.hidden);
  state.positions[route.dataset.route]=steps[Math.min(steps.length-1,Math.max(0,i+(btn.matches('.advance')?1:-1)))].dataset.step||'done';
  store();show(true);
 });
 show();
});
