'use strict';
// Integrated research view; original account and research storage stay with Legal Intelligence.
special.intelligence=['Legal Intelligence','Research Tanzanian law, find authorities, build case briefs and use the research library.','Research'];
const departments=[['Practice','folder'],['Contracts','file'],['Litigation','gavel'],['Advisory','shield'],['Finance','money'],['Research','book']];
const departmentColors={Workspace:'#1a73e8',Practice:'#1a73e8',Contracts:'#2563eb',Litigation:'#b45309',Advisory:'#0d9488',Finance:'#188038',Research:'#7c3aed'};
let openDepartment=null;
function allDestinations(){return [...Object.entries(special).map(([k,s])=>[k,{title:s[0],group:s[2]}]),...Object.entries(schemas)]}
function expandForDepartment(){if(matchMedia('(max-width:800px)').matches){document.body.classList.add('mobile-expanded')}else if(document.body.classList.contains('nav-collapsed')){$('collapseNav').click()}}
function departmentButton(k,title,group){let b=btn(k==='overview'?'Dashboard':title,()=>{go(k);if(matchMedia('(max-width:800px)').matches)document.body.classList.remove('mobile-expanded')});b.className=k===current?'active':'';b.replaceChildren(uiIcon(k==='intelligence'?'book':iconFor(k,group)),el('span',k==='overview'?'Dashboard':title,'nav-label'));b.title=title;if(k===current)b.setAttribute('aria-current','page');return b}
const priorDepartmentNav=renderNav;renderNav=function(){priorDepartmentNav();const n=$('nav'),entries=allDestinations();n.replaceChildren();for(const k of ['overview','timeline','intelligence']){const e=entries.find(x=>x[0]===k)[1],b=departmentButton(k,e.title,e.group);b.classList.add('direct-nav');if(k==='intelligence')b.classList.add('intelligence-direct');n.append(b)}
for(const [group,icon] of departments){const items=entries.filter(([k,v])=>v.group===group&&k!=='intelligence');if(!items.length)continue;let wrap=el('div',undefined,'department');wrap.dataset.group=group;let head=btn(group,()=>{const closed=openDepartment!==group||document.body.classList.contains('nav-collapsed')||(matchMedia('(max-width:800px)').matches&&!document.body.classList.contains('mobile-expanded'));expandForDepartment();openDepartment=closed?group:null;drawGroups()});head.className='department-head';head.dataset.group=group;head.setAttribute('aria-controls','dept-'+group);let mark=el('span',undefined,'dept-symbol');mark.append(uiIcon(icon));let chev=uiIcon('chevron');chev.classList.add('dept-chevron');head.replaceChildren(mark,el('span',group,'nav-label'),chev);let sub=el('div',undefined,'department-children');sub.id='dept-'+group;for(const [k,v] of items)sub.append(departmentButton(k,v.title,group));wrap.append(head,sub);n.append(wrap)}drawGroups();document.body.style.setProperty('--module-accent',departmentColors[schemas[current]?.group||special[current]?.[2]]||departmentColors.Workspace)};
function drawGroups(){for(const head of $('nav').querySelectorAll('.department-head')){let expanded=head.dataset.group===openDepartment;head.setAttribute('aria-expanded',String(expanded));$(head.getAttribute('aria-controls')).hidden=!expanded}}
const priorDeptGo=go;go=function(k){let g=schemas[k]?.group||special[k]?.[2];if(departments.some(x=>x[0]===g)&&k!=='intelligence')openDepartment=g;priorDeptGo(k)};
const priorDeptRender=render;
let intelligenceHost=null;
// Legal Intelligence is implemented by intelligence-native.js, never an iframe.
render=function(){priorDeptRender()};
const priorResources=renderResources;renderResources=function(c){priorResources(c);for(const a of c.querySelectorAll('a[href*="wycliffe-legal-intelligence"]')){a.removeAttribute('target');a.href='#intelligence';a.onclick=e=>{e.preventDefault();go('intelligence')}}};
document.querySelector('.asidefoot a[href*="wycliffe-legal-intelligence"]').remove();
render();
