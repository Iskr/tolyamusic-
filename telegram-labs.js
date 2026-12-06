(() => {
  'use strict';
  const params=new URLSearchParams(location.search);
  if(params.get('app')!=='telegram')return;
  document.documentElement.dataset.tmLab='telegram';
  const web=document.querySelector('[data-lab-browser]');
  const back=document.querySelector('[data-lab-back]');
  const catalog=new URL('./games.html',location.href);
  catalog.searchParams.set('app','telegram');
  if(['ru','en'].includes(params.get('lang')))catalog.searchParams.set('lang',params.get('lang'));
  if(back)back.href=catalog.href;
  if(web){
    const outside=new URL(location.href);
    outside.searchParams.delete('app');outside.hash='';
    web.href=outside.href;
  }
  const goBack=()=>location.assign(catalog.href);
  let attached=false;
  function setUp(){
    const app=window.Telegram?.WebApp;
    if(attached||!app||!(app.initData||app.initDataUnsafe?.query_id||(app.platform&&app.platform!=='unknown')))return;
    attached=true;
    const nativeBack=app.BackButton;
    try{app.ready?.();app.expand?.();}catch{}
    try{nativeBack?.onClick?.(goBack);nativeBack?.show?.();}catch{}
    try{app.setHeaderColor?.('#f7e4d5');}catch{}
    if(typeof app.openLink==='function'&&web)web.addEventListener('click',e=>{
      if(e.button>0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.defaultPrevented)return;
      try{app.openLink(web.href,{try_instant_view:false});e.preventDefault();}catch{}
    });
    window.addEventListener('pagehide',()=>{
      try{nativeBack?.offClick?.(goBack);nativeBack?.hide?.();}catch{}
      attached=false;
    },{once:true});
  }
  if(window.Telegram?.WebApp)setUp();
  else{
    const sdk=document.createElement('script');
    sdk.src='https://telegram.org/js/telegram-web-app.js';
    sdk.addEventListener('load',setUp,{once:true});
    document.head.append(sdk);
  }
  window.addEventListener('pageshow',setUp);
})();
