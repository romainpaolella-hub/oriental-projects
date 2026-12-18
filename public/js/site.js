/* KOH SAMUI ESTATE v3 — interactions */
(function(){
  var $=function(s,c){return (c||document).querySelector(s)};
  var LANG=(document.documentElement.lang||'fr').slice(0,2).toLowerCase()==='en'?'en':'fr';
  // Langue d'ouverture : la page d'accueil FR renvoie vers l'anglais sauf choix explicite du français
  // (voir le script en tête de index.html). Naviguer sur une page FR (hors accueil) mémorise le français,
  // naviguer sur une page EN mémorise l'anglais : la dernière langue visitée l'emporte.
  try{
    if(LANG==='en') localStorage.setItem('od_lang','en');
    else if(!/^\/(index\.html)?$/.test(location.pathname)) localStorage.setItem('od_lang','fr');
  }catch(e){}
  var baht=function(n){return '฿'+Math.round(n).toLocaleString(LANG==='en'?'en-US':'fr-FR').replace(/[  ]/g,' ')};
  var num1=function(n){var s=n.toFixed(1);return LANG==='en'?s:s.replace('.',',')};
  var pct=function(n){return num1(n)+' %'};
  var yrs=function(n){return LANG==='en'?(n===1?' yr':' yrs'):(n===1?' an':' ans')};
  var I18N={
    fr:{discover:'Découvrir le programme →', seePhotos:'Voir les photos →', info:'Info →',
        soonName:'Villa à venir', soonNote:'Photos & détails bientôt', delivered:'Livrée',
        realisation:'Réalisation', photo:'photo',
        rentLine:function(r,g){return 'Loué '+r+'/mois · ≈ '+g+' brut'},
        thanksTitle:'Demande bien reçue',
        thanksDl:'Votre brochure se télécharge sur votre appareil. Notre équipe locale francophone vous recontacte sous 24 h.',
        thanksDlMail:'Votre brochure se télécharge sur votre appareil, et nous vous l’envoyons aussi par e-mail. Notre équipe locale francophone vous recontacte sous 24 h.',
        thanksNoDl:'Votre demande a bien été envoyée. Notre équipe vous envoie la brochure adaptée sous 24 h.',
        thanksNoDlMail:'Votre demande a bien été envoyée. Nous vous envoyons la brochure adaptée par e-mail sous 24 h.',
        mailNote:'Rien dans votre boîte de réception ? Regardez vos courriers indésirables (spam).',
        mailNoteBtn:'Rien dans votre boîte de réception ? Regardez vos courriers indésirables (spam), ou utilisez le bouton ci-dessus.',
        preDl:'À l’envoi, la brochure se télécharge directement (vérifiez vos téléchargements) et vous est aussi envoyée par e-mail à l’adresse indiquée. Pensez à regarder vos courriers indésirables.',
        preNoDl:'Notre équipe vous envoie la brochure par e-mail à l’adresse indiquée. Pensez à regarder vos courriers indésirables.',
        thanksSoon:'Merci ! Votre demande est bien enregistrée. Nous vous enverrons la brochure Hidden Jungle dès sa publication et nous vous rappellerons au lancement du programme.',
        rappelMsg:'Je souhaite recevoir la brochure Hidden Jungle et être rappelé(e) au lancement du programme.',
        errInput:'Vérifiez votre nom et votre adresse e-mail, puis réessayez.',
        errSend:function(hasDl){return "L'envoi n'a peut-être pas abouti"+(hasDl?', mais votre brochure se télécharge ci-dessous':'')+". En cas de doute, écrivez-nous sur WhatsApp au +66 655 767 871."},
        c:{price:'Prix de la villa', rent:'Loyer mensuel estimé', rentHint:'Location longue durée ou saisonnière lissée',
           costs:'Charges & gestion', costsHint:'du revenu locatif', gross:'Rendement brut',
           annual:'Revenu locatif annuel', netY:'Rendement net estimé',
           chooseVilla:'Choisissez votre villa', scenario:'Scénario locatif',
           nightsYr:'Nuits louées par an', adr:'Prix moyen par nuit', holding:'Durée de détention',
           grossEst:'Rendement brut estimé', netAnnual:'Revenu net annuel', monthly:'Revenu mensuel moyen',
           cumul:'Revenus nets cumulés', share:'Part du prix couverte', payback:'Retour sur investissement',
           nights:'nuits', night:'nuit', nightsPerYr:'nuits / an', cumulOver:'Revenus nets cumulés sur'}},
    en:{discover:'Explore the programme →', seePhotos:'View photos →', info:'Details →',
        soonName:'Villa coming soon', soonNote:'Photos & details soon', delivered:'Delivered',
        realisation:'Project', photo:'photo',
        rentLine:function(r,g){return 'Let at '+r+'/month · ≈ '+g+' gross'},
        thanksTitle:'Request received',
        thanksDl:'Your brochure is downloading to your device. Our local English-speaking team will get back to you within 24 h.',
        thanksDlMail:'Your brochure is downloading to your device, and we are also emailing it to you. Our local English-speaking team will get back to you within 24 h.',
        thanksNoDl:'Your request has been sent. Our team will email you the relevant brochure within 24 h.',
        thanksNoDlMail:'Your request has been sent. We are emailing you the relevant brochure within 24 h.',
        mailNote:'Nothing in your inbox? Check your spam or junk folder.',
        mailNoteBtn:'Nothing in your inbox? Check your spam or junk folder, or use the button above.',
        preDl:'When you send the form, the brochure downloads straight away (check your downloads) and is also emailed to the address you give. Please check your spam folder too.',
        preNoDl:'Our team emails you the brochure at the address you give. Please check your spam folder too.',
        thanksSoon:'Thank you! Your request has been recorded. We will send you the Hidden Jungle brochure as soon as it is published and call you back when the programme launches.',
        rappelMsg:'I would like to receive the Hidden Jungle brochure and be called back when the programme launches.',
        errInput:'Please check your name and email address, then try again.',
        errSend:function(hasDl){return "Your request may not have gone through"+(hasDl?', but your brochure is downloading below':'')+'. If in doubt, message us on WhatsApp at +66 655 767 871.'},
        c:{price:'Villa price', rent:'Estimated monthly rent', rentHint:'Long-term or averaged seasonal rental',
           costs:'Charges & management', costsHint:'of rental income', gross:'Gross yield',
           annual:'Annual rental income', netY:'Estimated net yield',
           chooseVilla:'Choose your villa', scenario:'Rental scenario',
           nightsYr:'Nights let per year', adr:'Average price per night', holding:'Holding period',
           grossEst:'Estimated gross yield', netAnnual:'Annual net income', monthly:'Average monthly income',
           cumul:'Cumulative net income', share:'Share of price covered', payback:'Payback period',
           nights:'nights', night:'night', nightsPerYr:'nights / yr', cumulOver:'Cumulative net income over'}}
  };
  var T=I18N[LANG];

  function initHeader(){var h=$('header');if(!h)return;var f=function(){h.classList.toggle('solid',window.scrollY>60||window.innerWidth<=960);document.documentElement.style.setProperty('--hdr',h.offsetHeight+'px')};window.addEventListener('scroll',f,{passive:true});window.addEventListener('resize',f);f();}
  function initMenu(){var b=$('.burger');if(!b)return;b.addEventListener('click',function(){document.documentElement.classList.toggle('mnav-open')});document.querySelectorAll('.mnav a').forEach(function(a){a.addEventListener('click',function(){document.documentElement.classList.remove('mnav-open')})});}

  /* srcset pour les images Sanity (redimensionnées à la volée par le CDN) */
  function srcsetAttr(u,sizes){
    if(!u||u.indexOf('cdn.sanity.io')===-1)return '';
    var b=u.replace(/&w=\d+/,'');
    return ' srcset="'+[640,960,1400].map(function(w){return b+'&w='+w+' '+w+'w'}).join(', ')+'" sizes="'+sizes+'"';
  }

  /* ---------- Carrousel hero ---------- */
  function renderHero(){
    var box=$('#hero'); if(!box||!window.HERO)return;
    var H=window.HERO, cur=0, timer=null;
    var html=H.map(function(s,i){
      var dim = s.w ? ' width="'+s.w+'" height="'+s.h+'"' : '';
      var media = s.type==='video'
        ? (i===0 ? '<video src="'+s.src+'" poster="'+(s.poster||'')+'"'+dim+' muted playsinline preload="auto"></video>' : '<video data-src="'+s.src+'" data-poster="'+(s.poster||'')+'"'+dim+' muted playsinline preload="metadata"></video>')
        : (i===0 ? '<img src="'+s.img+'"'+dim+' alt="'+(s.title||'')+'" fetchpriority="high">' : '<img data-src="'+s.img+'"'+dim+' alt="'+(s.title||'')+'" decoding="async">');
      /* slide de marque : fond vidéo nu + wordmark "KOH SAMUI ESTATE" superposé
         en HTML/CSS (masque PNG responsive), on n'ajoute qu'un CTA discret en bas. */
      var overlay = s.brand
        ? '<div class="hbrand" aria-hidden="true"><span class="hbrand-glow"></span>'
          + '<span class="hbrand-dust"><i style="left:8%;--d:10s;--delay:0s"></i><i style="left:24%;--d:12s;--delay:2.4s"></i><i style="left:40%;--d:9s;--delay:1.1s"></i><i style="left:56%;--d:13s;--delay:3.3s"></i><i style="left:72%;--d:10.5s;--delay:.7s"></i><i style="left:88%;--d:11.5s;--delay:2s"></i></span>'
          + '<span class="hbrand-mark" role="img" aria-label="Koh Samui Estate">KOH SAMUI ESTATE</span></div>'
        : '';
      var inner = s.brand
        ? '<a class="btn" style="margin-top:auto;background:var(--brass-bright);border-color:var(--brass-bright);color:#2a2015" href="'+s.href+'">'+s.cta+'</a>'
        : (s.badge?'<span class="macaron"><i></i>'+s.badge+'</span>':'')+'<div class="k">'+s.kicker+'</div><h2>'+s.title+'</h2><div class="s">'+s.sub+'</div><a class="btn" href="'+s.href+'">'+s.cta+' →</a>';
      return '<div class="hslide'+(i===0?' on':'')+(s.brand?' hslide-v-brand':'')+'" data-i="'+i+'">'+media+overlay+'<div class="hslide-in'+(s.brand?' hslide-brand':'')+'">'+inner+'</div></div>';
    }).join('')
    + '<button class="hero-arrow hero-prev" aria-label="'+(LANG==='en'?'Previous':'Précédent')+'">‹</button><button class="hero-arrow hero-next" aria-label="'+(LANG==='en'?'Next':'Suivant')+'">›</button>'
    + '<div class="hero-dots">'+H.map(function(s,i){return '<button type="button" data-i="'+i+'"'+(i===0?' class="on"':'')+' aria-label="'+(LANG==='en'?'Show slide '+(i+1)+' of '+H.length:'Afficher la vue '+(i+1)+' sur '+H.length)+'"></button>'}).join('')+'</div>';
    /* 1re vue déjà écrite dans la page (affichage immédiat, sans attendre Sanity) :
       on la conserve telle quelle si elle est identique à celle du CMS, sinon on remplace tout. */
    var keep=box.querySelector('.hslide[data-static]'), tmp=document.createElement('div');
    tmp.innerHTML=html;
    var fresh=tmp.querySelector('.hslide');
    if(keep&&fresh&&keep.innerHTML===fresh.innerHTML){ keep.removeAttribute('data-static'); tmp.replaceChild(keep,fresh); box.innerHTML=''; while(tmp.firstChild)box.appendChild(tmp.firstChild); }
    else { box.innerHTML=html; }
    /* vues 2+ : photos/vidéos chargées seulement une fois la page affichée (ou au 1er changement de vue) */
    var woke=false;
    function wake(){ if(woke)return; woke=true;
      box.querySelectorAll('[data-src]').forEach(function(el){ el.src=el.getAttribute('data-src'); el.removeAttribute('data-src'); var p=el.getAttribute('data-poster'); if(p){el.poster=p; el.removeAttribute('data-poster');} }); }
    if(document.readyState==='complete') setTimeout(wake,1200); else window.addEventListener('load',function(){setTimeout(wake,1200)});
    var slides=box.querySelectorAll('.hslide'), dots=box.querySelectorAll('.hero-dots button');

    function play(i){
      slides.forEach(function(sl){ sl.querySelectorAll('video').forEach(function(v){ try{v.pause();}catch(e){} }); });
      clearTimeout(timer);
      var s=H[i], sl=slides[i], v=sl.querySelector('video');
      if(v){
        v.loop=true; // chaque clip boucle jusqu'à ce que le carrousel avance
        try{v.currentTime=0;var p=v.play();if(p&&p.catch)p.catch(function(){});}catch(e){}
        var arm=function(){
          clearTimeout(timer);
          var d=(v.duration&&isFinite(v.duration))?v.duration*1000:13000;
          timer=setTimeout(next, Math.max(12000, Math.min(d, 16000))); // durée d'affichage homogène
        };
        if(v.readyState>=1 && v.duration){ arm(); }
        else { timer=setTimeout(next, 13000); v.addEventListener('loadedmetadata', arm, {once:true}); }
      } else { timer=setTimeout(next, 6500); }
    }
    function go(i){wake();cur=(i+H.length)%H.length;
      slides.forEach(function(sl,k){sl.classList.toggle('on',k===cur)});
      dots.forEach(function(d,k){d.classList.toggle('on',k===cur)});
      play(cur);
    }
    function next(){go(cur+1)}
    box.querySelector('.hero-next').addEventListener('click',function(){go(cur+1)});
    box.querySelector('.hero-prev').addEventListener('click',function(){go(cur-1)});
    dots.forEach(function(d){d.addEventListener('click',function(){go(+d.dataset.i)})});
    play(0);
  }

  /* ---------- Encarts programmes ---------- */
  function renderEncarts(){
    var box=$('#encarts'); if(!box||!window.PROJECTS)return;
    box.innerHTML=window.PROJECTS.map(function(p){
      return '<a class="encart" href="'+p.href+'">'
        +'<div class="media"><img src="'+p.img+'"'+srcsetAttr(p.img,'(max-width: 900px) 100vw, 640px')+(p.w?' width="'+p.w+'" height="'+p.h+'"':'')+' alt="'+p.name+'" loading="lazy" decoding="async"><span class="badge '+p.status+'">'+p.statusLabel+'</span></div>'
        +'<div class="body"><div class="zn">'+p.zone+'</div><h2>'+p.name+'</h2>'
        +'<p class="pitch">'+p.pitch+'</p>'
        +'<div class="kfacts">'+p.facts.map(function(f){return '<span>'+f+'</span>'}).join('')+'</div>'
        +'<span class="link-under">'+T.discover+'</span></div></a>';
    }).join('');
  }

  /* ---------- Villas en vente ---------- */
  function renderDispos(){
    var box=$('#dispos'); if(!box||!window.DISPOS)return;
    var langPrefix=location.pathname.indexOf('/en/')===0?'/en/':'/';
    box.innerHTML=window.DISPOS.map(function(v){
      if(v.placeholder) return '<div class="vcard soon"><div><div class="tag">'+(v.name||T.soonName)+'</div><div class="sub">'+(v.note||T.soonNote)+'</div></div></div>';
      var rentLine='';
      if(v.rentMonthly){var gross=(v.rentMonthly*12/v.price*100);rentLine='<small>'+T.rentLine(baht(v.rentMonthly),pct(gross))+'</small>';}
      return '<div class="vcard">'
        +'<div class="im"><img src="'+v.img+'"'+srcsetAttr(v.img,'(max-width: 900px) 100vw, 480px')+(v.w?' width="'+v.w+'" height="'+v.h+'"':'')+' alt="'+v.name+'" loading="lazy" decoding="async"><span class="badge dispo">'+v.statusLabel+'</span></div>'
        +'<div class="bd"><h3>'+v.name+'</h3>'
        + v.specs.map(function(s){return '<div class="li">'+s+'</div>'}).join('')
        +'<div class="ft"><div class="pr">'+baht(v.price)+rentLine+'</div><a class="link-under" href="'+langPrefix+(v.href||'contact.html')+'">'+T.info+'</a></div>'
        +'</div></div>';
    }).join('');
  }

  /* ---------- Réassurance ---------- */
  function renderStats(){var box=$('#stats');if(box&&window.STATS)box.innerHTML=window.STATS.map(function(s){return '<div class="st"><b>'+s.n+'</b><span>'+s.l+'</span></div>'}).join('');}

  /* ---------- Réalisations (cartes villa, accueil) ---------- */
  function realisationUrls(v){
    if(v.files) return v.files.map(function(f){return (v.folder||'')+f});
    var out=[]; for(var i=1;i<=v.count;i++){out.push('images/realisations/'+v.slug+'/'+('0'+i).slice(-2)+'.jpg')}
    return out;
  }
  function renderRealisations(){
    var box=$('#realisations-grid'); if(!box||!window.REALISATIONS_VILLAS)return;
    box.innerHTML=window.REALISATIONS_VILLAS.map(function(v){
      return '<a class="parcel" href="'+v.href+'" style="display:block;color:inherit">'
        +'<div class="im"><img src="'+v.cover+'"'+srcsetAttr(v.cover,'(max-width: 900px) 100vw, 480px')+(v.w?' width="'+v.w+'" height="'+v.h+'"':'')+' alt="'+v.name+'" loading="lazy" decoding="async"><span class="badge dispo" style="top:14px;left:14px">'+(v.tag||T.delivered)+'</span></div>'
        +'<div class="bd"><div class="st">'+v.zone+'</div><h4>'+v.name+'</h4><p>'+v.blurb+'</p>'
        +'<span class="link-under" style="margin-top:14px;font-size:10px">'+T.seePhotos+'</span></div></a>';
    }).join('');
  }

  /* ---------- Réalisations (galerie d'une villa, page dédiée) ---------- */
  function renderRealisationGallery(){
    var box=$('#rgal'); if(!box||!window.OD_RGAL)return;
    var C=window.OD_RGAL, base=C.base||'';
    var urls = C.files
      ? C.files.map(function(f){return base+(C.folder||'')+f})
      : (function(){var a=[];for(var i=1;i<=C.count;i++){a.push(base+'images/realisations/'+C.slug+'/'+('0'+i).slice(-2)+'.jpg')}return a})();
    var dims = (C.dims || []).slice();
    if(C.lead && C.lead>=1 && C.lead<=urls.length){ urls.unshift(urls.splice(C.lead-1,1)[0]); if(dims.length>=C.lead){ dims.unshift(dims.splice(C.lead-1,1)[0]); } }
    window.OD_GALLERY=urls;
    box.innerHTML=urls.map(function(u,i){
      var cls = i===0 ? 'big lead' : ((i%7)===3 ? 'wide' : '');
      var d = dims[i], dim = (d && d[0]) ? ' width="'+d[0]+'" height="'+d[1]+'"' : '';
      var tu=u.indexOf('images/realisations/')>-1?u.replace(/\/([^\/]+)$/,'/t/$1'):u;
      return '<button class="'+cls+'" onclick="openLb('+i+')"><img src="'+tu+'" onerror="this.onerror=null;this.src=\''+u+'\'"'+dim+' alt="'+(C.alt||T.realisation)+' — '+T.photo+' '+(i+1)+'" loading="lazy"></button>';
    }).join('');
  }

  /* ---------- Lightbox ---------- */
  var li=0;
  window.openLb=function(i){var g=window.OD_GALLERY||[];if(!g.length)return;li=i;$('#lb-img').src=g[i];$('#lb').classList.add('open');document.body.style.overflow='hidden'};
  window.closeLb=function(){var el=$('#lb');if(el){el.classList.remove('open');document.body.style.overflow=''}};
  window.navLb=function(d){var g=window.OD_GALLERY||[];li=(li+d+g.length)%g.length;$('#lb-img').src=g[li]};
  function initLb(){var el=$('#lb');if(!el)return;el.addEventListener('click',function(e){if(e.target.id==='lb')closeLb()});document.addEventListener('keydown',function(e){if(!el.classList.contains('open'))return;if(e.key==='Escape')closeLb();if(e.key==='ArrowLeft')navLb(-1);if(e.key==='ArrowRight')navLb(1)});}

  /* ---------- Simulateur ---------- */
  function initCalc(){
    var box=$('#calc'); if(!box||!window.OD_SIM)return;
    var cfg=window.OD_SIM, cost=cfg.costs||35;
    var seg=cfg.types.length>1 ? '<div class="seg">'+cfg.types.map(function(t,i){return '<button data-i="'+i+'"'+(i===0?' class="on"':'')+'>'+t.name+'</button>'}).join('')+'</div>' : '';
    box.innerHTML='<div class="calc-controls">'+seg
      +'<div class="cf"><label>'+T.c.price+' <b id="c-price"></b></label><input type="range" id="r-price"></div>'
      +'<div class="cf"><label>'+T.c.rent+' <b id="c-rent"></b></label><input type="range" id="r-rent" min="15000" max="200000" step="5000"><div class="hint">'+T.c.rentHint+'</div></div>'
      +'<div class="cf"><label>'+T.c.costs+' <b id="c-cost"></b></label><input type="range" id="r-cost" min="25" max="45" step="1" value="'+cost+'"><div class="hint">'+T.c.costsHint+'</div></div></div>'
      +'<div class="calc-out"><div class="donut" id="donut"><div class="donut-in"><b><span id="c-gross">0</span>%</b><span>'+T.c.gross+'</span></div></div>'
      +'<div class="calc-lines"><div><span>'+T.c.annual+'</span><b id="c-annual"></b></div><div><span>'+T.c.netY+'</span><b id="c-net"></b></div></div></div>';
    var rP=$('#r-price'),rR=$('#r-rent'),rC=$('#r-cost');
    function load(i){var t=cfg.types[i];rP.min=Math.round(t.price*0.85/1e5)*1e5;rP.max=Math.round(t.price*1.3/1e5)*1e5;rP.step=1e5;rP.value=t.price;rR.value=t.rent}
    function calc(){var price=+rP.value,rent=+rR.value,c=+rC.value;var annual=rent*12,gross=annual/price*100,net=annual*(1-c/100)/price*100;
      $('#c-price').textContent=baht(price);$('#c-rent').textContent=baht(rent);$('#c-cost').textContent=c+' %';
      $('#c-gross').textContent=num1(gross);$('#c-annual').textContent=baht(annual);$('#c-net').textContent=pct(net);
      $('#donut').style.setProperty('--p',Math.max(0,Math.min(100,gross/15*100)));}
    [rP,rR,rC].forEach(function(r){r.addEventListener('input',calc)});
    box.querySelectorAll('.seg button').forEach(function(b){b.addEventListener('click',function(){box.querySelectorAll('.seg button').forEach(function(x){x.classList.remove('on')});b.classList.add('on');load(+b.dataset.i);calc()})});
    load(0);calc();
  }

  /* ---------- Simulateur complet (parcelle + scénario + durée) ----------
     Chaque villa peut porter ses propres scenarios[]/costs (ex. la page
     calculateur autonome, qui combine des villas de programmes différents
     avec des hypothèses de loyer très différentes) ; à défaut, on retombe
     sur les scenarios/costs globaux — comportement inchangé pour les pages
     programme existantes, qui ne définissent jamais ces champs par villa. */
  function initFullCalc(){
    var box=$('#calc'); if(!box||!window.OD_SIM_FULL)return;
    var C=window.OD_SIM_FULL;
    function scenariosFor(pi){ return C.plots[pi].scenarios||C.scenarios; }
    function costFor(pi){ return ((C.plots[pi].costs!=null?C.plots[pi].costs:C.costs)||35)/100; }
    var st={plot:0, scen:(C.defaultScenario!=null?C.defaultScenario:1), nights:0, adr:0, years:(C.horizons&&C.horizons[1])||5};
    var scen0=scenariosFor(st.plot);
    st.nights=scen0[st.scen].nights; st.adr=scen0[st.scen].adr;
    var plotBtns=C.plots.map(function(p,i){return '<button data-i="'+i+'"><span class="t">'+p.name+'</span><span class="p">'+baht(p.price)+'</span></button>'}).join('');
    function scenBtnsHtml(){ return scenariosFor(st.plot).map(function(s,i){return '<button data-i="'+i+'"><span class="t">'+s.name+'</span><span class="d">'+s.nights+' '+T.c.nights+' · '+baht(s.adr)+' / '+T.c.night+'</span></button>'}).join(''); }
    var hzBtns=(C.horizons||[1,5,10]).map(function(h){return '<button data-h="'+h+'">'+h+yrs(h)+'</button>'}).join('');
    box.innerHTML='<div class="fcalc"><div class="fgrid">'
      +'<div class="fcol fcol-controls">'
        +'<div class="frow"><span class="flabel">'+(C.plotLabel||T.c.chooseVilla)+'</span><div class="fseg" id="f-plots">'+plotBtns+'</div></div>'
        +'<div class="frow"><span class="flabel">'+T.c.scenario+'</span><div class="fseg" id="f-scen">'+scenBtnsHtml()+'</div></div>'
        +'<label><span>'+T.c.nightsYr+' <b id="f-nights-v"></b></span><input type="range" id="f-nights" min="60" max="300" step="1"></label>'
        +'<label><span>'+T.c.adr+' <b id="f-adr-v"></b></span><input type="range" id="f-adr" min="500" max="15000" step="100"></label>'
        +'<span class="flabel">'+T.c.holding+'</span><div class="fseg hz" id="f-hz">'+hzBtns+'</div>'
      +'</div><div class="fcol fcol-result">'
        +'<span class="fkick">'+T.c.grossEst+'</span><div class="fbig" id="f-gross">—</div>'
        +'<div class="fnet"><b id="f-net">—</b></div>'
        +'<div class="fline"><span>'+T.c.annual+'</span><b id="f-annual"></b></div>'
        +'<div class="fline"><span>'+T.c.netAnnual+'</span><b id="f-netannual"></b></div>'
        +'<div class="fline"><span>'+T.c.monthly+'</span><b id="f-monthly"></b></div>'
        +'<div class="fline"><span id="f-cumul-l">'+T.c.cumul+'</span><b id="f-cumul"></b></div>'
        +'<div class="fline"><span>'+T.c.share+'</span><b id="f-share"></b></div>'
        +'<div class="fline"><span>'+T.c.payback+'</span><b id="f-payback"></b></div>'
      +'</div></div></div>';
    var rN=$('#f-nights'),rA=$('#f-adr');
    function setActive(sel,i,attr){box.querySelectorAll(sel+' button').forEach(function(b){b.classList.toggle('on',(b.getAttribute(attr))==String(i))})}
    function draw(){
      var price=C.plots[st.plot].price, cost=costFor(st.plot), annual=st.nights*st.adr, gross=annual/price*100;
      var netAnnual=annual*(1-cost), netY=netAnnual/price*100, cumul=netAnnual*st.years, share=cumul/price*100, payback=price/annual, monthly=annual/12;
      rN.value=st.nights; rA.value=st.adr;
      $('#f-nights-v').textContent=st.nights+' '+T.c.nightsPerYr;
      $('#f-adr-v').textContent=baht(st.adr)+' / '+T.c.night;
      $('#f-gross').textContent=num1(gross)+' %';
      $('#f-net').textContent=pct(netY);
      $('#f-annual').textContent=baht(annual);
      $('#f-netannual').textContent=baht(netAnnual);
      $('#f-monthly').textContent=baht(monthly);
      $('#f-cumul-l').textContent=T.c.cumulOver+' '+st.years+yrs(st.years);
      $('#f-cumul').textContent=baht(cumul);
      $('#f-share').textContent=share.toFixed(0)+' %';
      $('#f-payback').textContent=num1(payback)+yrs(payback<=1?1:2);
      setActive('#f-plots',st.plot,'data-i'); setActive('#f-scen',st.scen,'data-i'); setActive('#f-hz',st.years,'data-h');
    }
    box.querySelector('#f-plots').addEventListener('click',function(e){
      var b=e.target.closest('button');
      if(b){
        st.plot=+b.dataset.i;
        var sc=scenariosFor(st.plot);
        if(st.scen<0||st.scen>=sc.length) st.scen=0;
        st.nights=sc[st.scen].nights; st.adr=sc[st.scen].adr;
        box.querySelector('#f-scen').innerHTML=scenBtnsHtml();
        draw();
      }
    });
    box.querySelector('#f-scen').addEventListener('click',function(e){var b=e.target.closest('button');if(b){st.scen=+b.dataset.i;var sc=scenariosFor(st.plot);st.nights=sc[st.scen].nights;st.adr=sc[st.scen].adr;draw()}});
    box.querySelector('#f-hz').addEventListener('click',function(e){var b=e.target.closest('button');if(b){st.years=+b.dataset.h;draw()}});
    rN.addEventListener('input',function(){st.nights=+rN.value;st.scen=-1;draw()});
    rA.addEventListener('input',function(){st.adr=+rA.value;st.scen=-1;draw()});
    draw();
  }

  /* ---------- Sous-nav collante (surlignage) ---------- */
  function initSubnav(){
    var nav=$('.subnav'); if(!nav)return;
    // Uniquement pour les sous-navs à ancres (#section). Les sous-navs qui
    // pointent vers d'autres pages gardent leur classe .active du HTML.
    var links=[].slice.call(nav.querySelectorAll('a')).filter(function(a){
      return (a.getAttribute('href')||'').charAt(0)==='#';
    });
    if(!links.length) return;
    var secs=links.map(function(a){return document.querySelector(a.getAttribute('href'))}).filter(Boolean);
    window.addEventListener('scroll',function(){
      var y=window.scrollY+120, act=secs[0];
      secs.forEach(function(s){if(s.offsetTop<=y)act=s});
      links.forEach(function(a){a.classList.toggle('active',a.getAttribute('href')==='#'+(act&&act.id))});
    },{passive:true});
  }

  /* ---------- Formulaire contact ---------- */
  var BROCHURES={
    'sea-view':'brochures/villa-sea-view-%L%.pdf',
    'eden-tropical':'brochures/eden-tropical-%L%.pdf',
    'terra-mare':'brochures/terra-mare-%L%.pdf',
    'tropical-golf-villa-2':'brochures/tropical-golf-villa-2-%L%.pdf',
    'villa-lilouana':'brochures/villa-lilouana-en.pdf',
    'ocean-180':'brochures/ocean-180-en.pdf',
    'baan-lyla':'brochures/baan-lyla-%L%.pdf'
  };
  // Document Sanity (programme ou villa clé en main) qui porte les champs brochureFr/brochureEn
  // pour la valeur "programme" du formulaire de contact — même correspondance pour l'URL et
  // pour savoir quelles langues griser dans le sélecteur. Les valeurs "villa" (tropical-golf-villa-1,
  // tropical-golf-villa-2, villa-lilouana) correspondent chacune à un segment du linkHref de la
  // villa concernée — pas de correspondance à coder en dur pour une future villa ajoutée pareil.
  function brochureSource(programme){
    var proj=(window.PROJECTS||[]).filter(function(p){return p.slug===programme})[0];
    if(proj) return proj;
    return (window.DISPOS||[]).filter(function(d){return d.href&&d.href.indexOf(programme)!==-1})[0]||null;
  }
  function brochureUrl(programme,langue){
    var L=langue==='en'?'en':'fr';
    var src=brochureSource(programme);
    var custom=src&&(L==='en'?src.brochureEn:src.brochureFr);
    if(custom) return custom;
    var tpl=BROCHURES[programme]; if(!tpl) return '';
    return '/'+tpl.replace('%L%', L);
  }
  // Langues disponibles pour la valeur "programme" sélectionnée — brochure Sanity en priorité,
  // repli sur le gabarit de fichier statique. Si rien n'est su (ex. "autre"), ne rien restreindre.
  function brochureAvailability(programme){
    var src=brochureSource(programme);
    var tpl=BROCHURES[programme];
    var fr=!!((src&&src.brochureFr)||(tpl&&tpl.indexOf('%L%')!==-1));
    var en=!!((src&&src.brochureEn)||tpl);
    if(!fr&&!en) return {fr:true,en:true};
    return {fr:fr,en:en};
  }
  // Grise l'option de langue sans brochure dispo pour le programme actuellement choisi,
  // et bascule automatiquement sur l'autre langue si celle sélectionnée devient indisponible.
  function updateBrochureLangOptions(){
    var form=$('#contact-form'); if(!form) return;
    var progSel=form.querySelector('select[name=programme]');
    var langSel=form.querySelector('select[name=brochure_langue]');
    if(!progSel||!langSel) return;
    var avail=brochureAvailability(progSel.value);
    var notAvail=LANG==='en'?'not available':'non disponible';
    [{opt:langSel.querySelector('option[value=fr]'),ok:avail.fr},
     {opt:langSel.querySelector('option[value=en]'),ok:avail.en}].forEach(function(o){
      if(!o.opt) return;
      if(!o.opt.dataset.label) o.opt.dataset.label=o.opt.textContent;
      o.opt.disabled=!o.ok;
      o.opt.textContent=o.ok?o.opt.dataset.label:(o.opt.dataset.label+' ('+notAvail+')');
    });
    if(langSel.value==='fr'&&!avail.fr&&avail.en) langSel.value='en';
    else if(langSel.value==='en'&&!avail.en&&avail.fr) langSel.value='fr';
  }
  // Les brochures locales (/brochures/*.pdf) sont même origine : l'attribut "download" force
  // un vrai téléchargement sans quitter la page. Les brochures téléversées dans Sanity sont sur
  // cdn.sanity.io (autre origine) : les navigateurs ignorent alors "download" et naviguent vers
  // le PDF dans l'onglet en cours, ce qui donne l'impression que le site "disparaît". Dans ce
  // cas on ouvre plutôt un nouvel onglet, pour que le site reste ouvert derrière.
  function isSameOrigin(url){
    return url.indexOf('http')!==0 || url.indexOf(location.origin)===0;
  }
  function triggerDownload(url){
    try{
      var a=document.createElement('a');
      a.href=url; a.rel='noopener'; a.style.display='none';
      if(isSameOrigin(url)) a.setAttribute('download',''); else a.target='_blank';
      document.body.appendChild(a); a.click();
      setTimeout(function(){ a.remove(); }, 0);
    }catch(e){ try{ window.open(url,'_blank','noopener'); }catch(e2){} }
  }
  function setBrochureLink(a,url){
    if(!a) return;
    a.href=url;
    if(isSameOrigin(url)){ a.setAttribute('download',''); a.removeAttribute('target'); }
    else { a.removeAttribute('download'); a.target='_blank'; }
  }

  function initContactForm(){
    var form=$('#contact-form'); if(!form)return;

    // Langue de la page -> champ caché + présélection de la langue de brochure
    var lang=(document.documentElement.lang||'fr').slice(0,2).toLowerCase();
    var lf=form.querySelector('input[name=lang]'); if(lf) lf.value=lang;
    var bl=form.querySelector('select[name=brochure_langue]'); if(bl) bl.value=(lang==='en'?'en':'fr');

    // Grise la langue de brochure indisponible pour le programme choisi, dès le départ et à
    // chaque changement de programme (affiné une seconde fois après le chargement du CMS).
    var progSel=form.querySelector('select[name=programme]');
    function updatePreNote(){
      var pre=$('#brochure-prenote'); if(!pre||!progSel) return;
      var bl2=form.querySelector('select[name=brochure_langue]');
      pre.textContent = (progSel.value!=='hidden-jungle' && brochureUrl(progSel.value, bl2?bl2.value:'fr')) ? T.preDl : T.preNoDl;
    }
    if(progSel) progSel.addEventListener('change', function(){ updateBrochureLangOptions(); updatePreNote(); });
    var bl3=form.querySelector('select[name=brochure_langue]'); if(bl3) bl3.addEventListener('change', updatePreNote);
    window.OD_updatePreNote=updatePreNote;
    updateBrochureLangOptions(); updatePreNote();

    // Arrivée depuis une page programme : ?programme=<slug>[&rappel=1] présélectionne le programme
    // et, pour « rappel », pré-remplit le message et marque la demande « à rappeler au lancement ».
    try{
      var qs=new URLSearchParams(location.search), qp=qs.get('programme');
      if(progSel&&qp&&progSel.querySelector('option[value="'+qp.replace(/[^a-z0-9-]/gi,'')+'"]')){ progSel.value=qp.replace(/[^a-z0-9-]/gi,''); updateBrochureLangOptions(); }
      if(qs.get('rappel')==='1'){
        var rf=form.querySelector('input[name=rappel]'); if(rf) rf.value='1';
        var ta=form.querySelector('textarea[name=message]'); if(ta&&!ta.value) ta.value=T.rappelMsg;
      }
    }catch(e){}

    // Chips "intention" -> input caché (valeurs multiples, séparées par des virgules)
    var chips=form.querySelectorAll('#intention-chips button');
    var hid=form.querySelector('input[name=intention]');
    function syncChips(){
      var v=[]; chips.forEach(function(b){ if(b.classList.contains('on')) v.push(b.dataset.v||b.textContent.trim()); });
      if(hid) hid.value=v.join(', ');
    }
    chips.forEach(function(b){ b.addEventListener('click',function(){ b.classList.toggle('on'); syncChips(); }); });

    form.addEventListener('submit',function(e){
      e.preventDefault();
      var ok=$('#contact-thanks'), err=$('#contact-error');
      if(err) err.hidden=true;
      var btn=form.querySelector('button[type=submit]');
      if(btn){ btn.disabled=true; btn.style.opacity=.5; }
      syncChips();
      var data={}; new FormData(form).forEach(function(v,k){ data[k]=v; });
      (function(){ var u=brochureUrl(data.programme, data.brochure_langue); if(u) data.brochure_url = u.indexOf('http')===0 ? u : location.origin+u; })();
      var tText=$('#thanks-text'), dl=$('#brochure-dl');
      function succeed(acked){
        form.querySelectorAll('input,select,textarea').forEach(function(el){ if(el.type!=='hidden') el.disabled=true; });
        var url=brochureUrl(data.programme, data.brochure_langue);
        var tTitle=$('#thanks-title'), tMail=$('#thanks-mail'), pre=$('#brochure-prenote');
        if(tTitle) tTitle.textContent=T.thanksTitle;
        if(pre) pre.hidden=true;
        if(btn) btn.hidden=true;
        if(url){
          if(tText) tText.textContent=acked?T.thanksDlMail:T.thanksDl;
          if(dl){ setBrochureLink(dl,url); dl.hidden=false; }
          if(tMail){ tMail.textContent=T.mailNoteBtn; tMail.hidden=!acked; }
          triggerDownload(url);
        } else {
          if(tText) tText.textContent=(data.programme==='hidden-jungle')?T.thanksSoon:(acked?T.thanksNoDlMail:T.thanksNoDl);
          if(dl) dl.hidden=true;
          if(tMail){ tMail.textContent=T.mailNote; tMail.hidden=!acked; }
        }
        if(ok){ ok.hidden=false; try{ ok.scrollIntoView({behavior:'smooth',block:'center'}); }catch(e){} }
      }
      fetch('/api/brochure',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)})
        .then(function(r){ return r.json().catch(function(){return {ok:r.ok}}); })
        .then(function(res){
          if(res && res.error==='invalid_input') throw new Error('invalid_input');
          succeed(!!(res && res.ack));
        })
        .catch(function(e){
          if(e && e.message==='invalid_input'){
            if(err){ err.textContent=T.errInput; err.hidden=false; }
            if(btn){ btn.disabled=false; btn.style.opacity=1; }
            return;
          }
          // Échec réseau : le formulaire a bien été rempli. On donne quand même
          // la brochure et on invite à confirmer par WhatsApp.
          var url=brochureUrl(data.programme, data.brochure_langue);
          if(err){ err.textContent=T.errSend(!!url); err.hidden=false; }
          if(btn){ btn.disabled=false; btn.style.opacity=1; }
          if(url){ if(dl){ setBrochureLink(dl,url); dl.hidden=false; } triggerDownload(url); }
        });
    });
  }

  /* ---------- Reveal ---------- */
  function initReveal(){if(window.matchMedia('(prefers-reduced-motion: reduce)').matches||!('IntersectionObserver'in window))return;
    var io=new IntersectionObserver(function(en){en.forEach(function(e){if(e.isIntersecting){e.target.style.opacity=1;e.target.style.transform='none';io.unobserve(e.target)}})},{rootMargin:'0px 0px -10% 0px'});
    document.querySelectorAll('[data-reveal]').forEach(function(el,i){el.style.opacity=0;el.style.transform='translateY(22px)';el.style.transition='opacity .7s ease '+((i%3)*70)+'ms, transform .7s '+((i%3)*70)+'ms';io.observe(el)});}

  function renderContent(){
    renderHero();renderEncarts();renderDispos();renderStats();renderRealisations();renderRealisationGallery();
    if(typeof window.OD_renderProgrammePage==='function') try{window.OD_renderProgrammePage()}catch(e){}
    if(typeof window.OD_renderVillaDispoPage==='function') try{window.OD_renderVillaDispoPage()}catch(e){}
    if(typeof window.OD_renderVillaTypePage==='function') try{window.OD_renderVillaTypePage()}catch(e){}
    if(typeof window.OD_renderProgrammeChrome==='function') try{window.OD_renderProgrammeChrome()}catch(e){}
    if(typeof window.OD_renderFooter==='function') try{window.OD_renderFooter()}catch(e){}
    if(typeof window.OD_renderContactPage==='function') try{window.OD_renderContactPage()}catch(e){}
    updateBrochureLangOptions(); if(window.OD_updatePreNote) window.OD_updatePreNote();
    // (re)construit les simulateurs après application du paramétrage CMS ;
    // no-op si la page n'a pas de #calc. Les fonctions relisent window.OD_SIM(_FULL).
    initCalc();initFullCalc();
  }

  document.addEventListener('DOMContentLoaded',function(){
    initHeader();initMenu();initLb();initCalc();initFullCalc();initSubnav();initContactForm();initReveal();
    var cms = (typeof window.OD_loadCMS === 'function') ? window.OD_loadCMS() : Promise.resolve(false);
    cms.catch(function(e){ if(window.console) console.warn('CMS indisponible, contenu par défaut :', e && e.message); })
       .then(renderContent);
  });
})();
