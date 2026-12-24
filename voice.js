/* Shared voice for every game. Order: a voice tapped in Grown-ups; then a downloaded Premium voice if the
   tablet lets web pages see one (UK first); then the most natural British English voice the tablet has.
   "The iPad's own voice" (DGVoice.IPAD) names no voice at all, so the tablet speaks with the one set in
   Settings, Accessibility. Safari often hides Premium voices from web pages, and this is the only way
   a web page can reach one. */
(function(){
 var ss=window.speechSynthesis;if(!ss||ss.__dgVoice)return;ss.__dgVoice=true;
 var KEY='dg_voice',IPAD='__ipad__';
 function pref(){try{return JSON.parse(localStorage.getItem(KEY)||'null');}catch(e){return null;}}
 /* two sizes of the same voice can share a name (Daniel and Daniel), so the voice's address is looked at as well */
 function uri(v){return v.voiceURI||'';}
 function quality(v){var n=v.name.toLowerCase(),s=0,a=n+' '+uri(v).toLowerCase();
  if(/premium/.test(a))s+=40;else if(/enhanced|natural|neural/.test(a))s+=30;
  if(/emma/.test(n))s+=50;if(/martha|arthur|serena|kate|daniel|jamie|stephanie|oliver|libby|sonia|ryan|maisie|thomas|hazel|george|susan/.test(n))s+=8;
  if(/google uk english/.test(n))s+=12;if(/microsoft/.test(n)&&/online/.test(n))s+=25;
  if(/compact|eloquence|eddy|grandma|grandpa|rocko|shelley|flo|reed|sandy|bad news|bells|boing|bubbles|cellos|good news|jester|organ|superstar|trinoids|whisper|wobble|zarvox|albert|fred|junior|ralph|kathy|bahh/.test(n))s-=60;
  if(v.localService)s+=2;return s;}
 /* a game that has only just opened may not have its list of voices yet: borrow the home page's */
 function voices(){var l=ss.getVoices();try{if(!l.length&&window.parent!==window&&window.parent.speechSynthesis)l=window.parent.speechSynthesis.getVoices();}catch(e){}return l||[];}
 function english(){return voices().filter(function(v){return /^en[-_]/i.test(v.lang);});}
 function premium(v){return /premium/i.test(v.name+' '+uri(v));}
 function best(){var vs0=english(),pr=vs0.filter(premium);if(pr.length){var prg=pr.filter(function(v){return /en[-_]GB/i.test(v.lang);});return (prg.length?prg:pr).slice().sort(function(a,b){return quality(b)-quality(a);})[0];}var em=english().filter(function(v){return /emma/i.test(v.name);}).sort(function(a,b){return quality(b)-quality(a);});if(em.length)return em[0];var vs=english(),gb=vs.filter(function(v){return /en[-_]GB/i.test(v.lang);});var pool=gb.length?gb:vs;
  return pool.slice().sort(function(a,b){return quality(b)-quality(a);})[0]||null;}
 /* before 23/12/2026 the Speed buttons also locked the voice by mistake: a voice saved without hand:1 no longer blocks a Premium one */
 function current(){var p=pref(),vs=voices();if(p&&p.name===IPAD)return null;if(p&&p.name&&(p.hand||!english().some(premium))){if(p.uri)for(var j=0;j<vs.length;j++)if(uri(vs[j])===p.uri)return vs[j];for(var i=0;i<vs.length;i++)if(vs[i].name===p.name)return vs[i];}return best();}

 var SAYS=[[/\bWD J1330\+6435\b/g,'W D J 1330 plus 6435'],[/\bexoplanet(s?)\b/gi,'exo planet$1'],[/\b2M1207\b/g,'2 M 1207'],[/\bK2-18/g,'K 2 18'],[/\bM87\b/g,'M 87'],
  [/\bTRAPPIST\b/g,'Trappist'],[/\bWASP\b/g,'Wasp'],[/\bKELT\b/g,'Kelt'],[/\bTrES\b/g,'Tres'],[/\bHAT-P\b/g,'Hat P'],[/\bCoRoT\b/g,'Corot'],[/\bTON\b/g,'Ton'],
  [/\b(HD|GJ|LHS|LTT|TOI|HR|YZ|BH|ISS)\b/g,function(m){return m.split('').join(' ');}],[/\bBH(\d)/g,'B H $1'],
  [/(\d)-?([a-h])(?=$|[\s,.!?])/g,function(m,d,l){return d+' '+l.toUpperCase();}],[/(\d) ([a-h])(?=$|[,.!?])/g,function(m,d,l){return d+' '+l.toUpperCase();}],
  [/([A-Za-z])-(\d)/g,'$1 $2'],[/([A-Za-z']) ([b-h])(?=$|[,.!?])/g,function(m,w,l){return w+' '+l.toUpperCase();}],
  [/\bBetelgeuse\b/g,'Beetle juice'],[/\bQuaoar\b/g,'Kwa war'],[/\bHaumea\b/g,'How may ah'],[/\bMakemake\b/g,'Mah kay mah kay'],[/\bGonggong\b/g,'Gong gong'],
  [/\bCharon\b/g,'Kair on'],[/\bIo\b/g,'Eye oh'],[/\bGliese\b/g,'Glee zuh'],[/\bPsyche\b/g,'Sigh key'],[/\bRyugu\b/g,'Ree oo goo'],[/\bHygiea\b/g,'High jee ah'],
  [/\bDeimos\b/g,'Day moss'],[/\bPhobos\b/g,'Foe boss'],[/\bEnceladus\b/g,'En sell a dus'],[/\bDimorphos\b/g,'Die mor fuss'],[/\bApophis\b/g,'A poff iss'],
  [/\bMimas\b/g,'My mass'],[/\bCeres\b/g,'Seer eez'],[/\bEris\b/g,'Ee riss'],[/\bSalacia\b/g,'Sa lay sha'],[/\bVaruna\b/g,'Va roo na'],[/\bRigel\b/g,'Rye jel'],[/\bSpica\b/g,'Spy ka'],
  [/\bGaia\b/g,'Guy ah'],[/\bTeegarden's\b/g,'Tee garden\'s'],[/\bPoltergeist\b/g,'Pole ter guyst']];
 function sayFix(t){if(!t)return t;for(var i=0;i<SAYS.length;i++)t=t.replace(SAYS[i][0],SAYS[i][1]);return t;}
 var orig=ss.speak.bind(ss),keep=null;
 /* Every game picks a basic UK voice before it speaks, and Safari ignores being told "no voice" once a voice has been picked. So when the
    iPad's own voice is chosen, a game's pick is never allowed to happen; and if one has slipped through, a clean copy is spoken instead. */
 try{var UP=window.SpeechSynthesisUtterance.prototype,VD=Object.getOwnPropertyDescriptor(UP,'voice');
  if(VD&&VD.set&&VD.configurable)Object.defineProperty(UP,'voice',{configurable:true,enumerable:VD.enumerable,get:VD.get,set:function(v){if(own())return;VD.set.call(this,v);}});}catch(e){}
 function clean(u){var c=new window.SpeechSynthesisUtterance(u.text);c.lang='en-GB';c.rate=u.rate;c.pitch=u.pitch;c.volume=u.volume;
  ['start','end','error','boundary','pause','resume','mark'].forEach(function(k){c['on'+k]=function(e){var f=u['on'+k];if(typeof f==='function')f.call(u,e);};});return c;}
 ss.speak=function(u){try{if(u&&u.text)u.text=sayFix(u.text);}catch(e){}try{var p=pref();u.rate=p&&p.rate?p.rate:0.95;u.pitch=p&&p.pitch?p.pitch:1;/* a character in a story has a voice of its own: higher or lower, faster or slower */if(u.dgp){u.pitch=u.dgp;u.rate=Math.max(.4,Math.min(2,u.rate*(u.dgr||1)));}}catch(e){}try{var v=current();if(v){u.voice=v;u.lang=v.lang;}else if(own()){u.lang='en-GB';if(u.voice)u=clean(u);}}catch(e){}keep=u;return orig(u);};
 function own(){var p=pref();return !!(p&&p.name===IPAD);}
 function save(o){try{localStorage.setItem(KEY,JSON.stringify(o));}catch(e){}}
 window.DGVoice={list:function(){return english().sort(function(a,b){var ga=/GB/i.test(a.lang)?1:0,gb=/GB/i.test(b.lang)?1:0;return gb-ga||quality(b)-quality(a);});},quality:quality,current:current,best:best,
  IPAD:IPAD,own:own,hasPremium:function(){return english().some(premium);},
  set:function(name,rate,pitch,addr){save({name:name,uri:addr||'',hand:1,rate:rate||0.95,pitch:pitch||1});},
  setRate:function(rate){var p=pref()||{};p.rate=rate;p.pitch=p.pitch||1;save(p);},
  auto:function(){var p=pref()||{};save({rate:p.rate||0.95,pitch:1});},
  pref:pref,sayFix:sayFix,
  /* a word in another language (Spanish Rocket): the best voice the tablet has for it, never the English one picked in Grown-ups */
  has:function(l){return voices().some(function(v){return v.lang.slice(0,2).toLowerCase()===l;});},
  foreign:function(text,lang,rate,done){ss.cancel();var l=lang.slice(0,2).toLowerCase(),home=new RegExp('^'+lang.replace('-','[-_]'),'i'),vs=voices().filter(function(v){return v.lang.slice(0,2).toLowerCase()===l;}).sort(function(a,b){return (home.test(b.lang)?200:0)+quality(b)-(home.test(a.lang)?200:0)-quality(a);});
   var u=new SpeechSynthesisUtterance(text);u.lang=vs[0]?vs[0].lang:lang;u.rate=rate||0.85;u.pitch=1;try{if(vs[0]){if(VD&&VD.set)VD.set.call(u,vs[0]);else u.voice=vs[0];}}catch(e){}if(done){u.onend=done;u.onerror=done;}keep=u;orig(u);return !!vs[0];},
  test:function(text){ss.cancel();var u=new SpeechSynthesisUtterance(text||"Hello Dexter! Let's play.");ss.speak(u);}};
 if(ss.addEventListener)ss.addEventListener('voiceschanged',function(){});ss.getVoices();
})();
