(async () => {
  window.addEventListener('hashchange',()=>location.reload());
  const keyString=location.hash.slice(1);
  const status=document.querySelector('#status');
  if(!/^[A-Za-z0-9_-]{43}$/.test(keyString))return;
  status.textContent='Loading your private tour…';
  try{
    const raw=Uint8Array.from(atob(keyString.replace(/-/g,'+').replace(/_/g,'/')+'='),char=>char.charCodeAt(0));
    const key=await crypto.subtle.importKey('raw',raw,'AES-GCM',false,['decrypt']);
    const response=await fetch('/tour.bin',{cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer'});
    if(!response.ok)throw new Error('Unable to load tour');
    const payload=new Uint8Array(await response.arrayBuffer());
    const data=await crypto.subtle.decrypt({name:'AES-GCM',iv:payload.slice(0,12)},key,payload.slice(12));
    const viewer=document.createElement('iframe');
    viewer.title='Carpenters interior walkthrough';
    viewer.allowFullscreen=true;
    viewer.setAttribute('allow','fullscreen');
    viewer.referrerPolicy='no-referrer';
    viewer.srcdoc=new TextDecoder().decode(data);
    document.body.replaceChildren(viewer);
  }catch{
    status.textContent='This tour could not open. Check that you have the full private link, then try again in Safari or Chrome.';
  }
})();