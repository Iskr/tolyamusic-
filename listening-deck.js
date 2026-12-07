/* Shared game transport. The outline is a decorative, neutral envelope, not
   task data (a spectrum would reveal answers in several of these games). */
(function () {
  'use strict';
  const t = (ru, en) => window.TM_LANG === 'en' ? en : ru;
  function ClockHead({clock}) {
    const {createElement:h,useEffect,useRef} = window.React;
    const ref=useRef(null);
    useEffect(()=>{
      let frame;
      const draw=()=>{
        if(!ref.current)return;
        const ratio=(clock.context.currentTime-clock.start)/(clock.end-clock.start);
        ref.current.hidden=ratio < 0 || ratio >= 1;
        ref.current.style.left=(Math.max(0,Math.min(1,ratio))*100)+'%';
        if(ratio < 1) frame=requestAnimationFrame(draw);
      };
      draw();
      return ()=>cancelAnimationFrame(frame);
    },[clock]);
    return h('span',{className:'tm-listening-head',ref,hidden:true,'aria-hidden':true});
  }
  function track({id, label, action, onPlay, active = false, disabled = false, stop = false, clock, position}) {
    const h = window.React.createElement;
    const glyph = active && !stop
      ? h('circle',{cx:12,cy:12,r:4})
      : active ? h('rect',{x:7,y:7,width:10,height:10,rx:1})
        : h('path',{d:'M8 5v14l11-7z'});
    return h('div',{key:id,className:'tm-listening-track','data-active':active?'yes':'no'},
      onPlay && h('button',{
        type:'button',className:'tm-listening-transport',onClick:onPlay,disabled,
        'aria-label':action || (active && stop ? t('Остановить: ','Stop: ') : t('Послушать: ','Listen to: '))+label
      },h('svg',{viewBox:'0 0 24 24',width:23,height:23,fill:'currentColor','aria-hidden':true},glyph)),
      h('div',{className:'tm-listening-readout'},
        h('div',{className:'tm-listening-caption'},h('strong',null,label),
          h('span',{className:'tm-listening-state',role:'status'},active ? t('Играет','Playing') : '')),
        h('div',{className:'tm-listening-wavebox'},
          active && clock ? h(ClockHead,{clock})
            : active && Number.isFinite(position) ? h('span',{className:'tm-listening-head','aria-hidden':true,style:{left:(position*100)+'%'}}) : null,
          h('svg',{className:'tm-listening-wave',viewBox:'0 0 184 26',preserveAspectRatio:'none','aria-hidden':true},
          h('path',{d:'M1 13H183',className:'tm-listening-axis'}),
          h('path',{d:'M2 13h8m7 0v1m8-3v5m8-7v9m8-11v13m8-15v17m8-18v19m8-18v17m8-15v13m8-12v11m8-14v17m8-17v17m8-15v13m8-15v17m8-18v19m8-19v19m8-17v15m8-12v9m8-7v5m8-3v1m7 0h8',className:'tm-listening-envelope'})))));
  }
  function view(tracks,{label,compact = false} = {}) {
    const h = window.React.createElement;
    return h('div',{
      className:'tm-listening-deck'+(compact?' is-compact':'')+(tracks.length>1?' is-comparison':''),
      role:'group','aria-label':label || t('Прослушивание','Listening')
    },tracks.map(track));
  }
  window.TM_LISTENING = Object.freeze({view});
})();
