const input=document.querySelector('#help-search');
const entries=[...document.querySelectorAll('.help-entry')];
const count=document.querySelector('#help-count');
input?.addEventListener('input',()=>{
 const query=input.value.trim().toLocaleLowerCase();let shown=0;
 for(const entry of entries){const match=entry.textContent.toLocaleLowerCase().includes(query);entry.hidden=!match;if(match)shown++}
 count.textContent=query?String(shown)+' / '+entries.length:'';
});

import('/ia-navigation.mjs?v=user-workflow-20261204').then(({mountIANavigation})=>mountIANavigation())
