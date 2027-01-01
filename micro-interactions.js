// KickedOpen micro-interactions v4.1 — self-hosted, no dependencies
(() => {
 const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
 const pointer = window.matchMedia("(hover:hover) and (pointer:fine)");
 const reduced = () => motion.matches || document.documentElement.classList.contains("motion-reduce");
 const $$ = (s, root=document) => [...root.querySelectorAll(s)];
 const NS="http://www.w3.org/2000/svg";
 function svgEl(name, attrs={}) {
   const el=document.createElementNS(NS,name);
   for(const [k,v] of Object.entries(attrs)) el.setAttribute(k,String(v));
   return el;
 }
 function span(cls, text="") {
   const el=document.createElement("span");
   el.className=cls; el.textContent=text; el.setAttribute("aria-hidden","true");
   return el;
 }

 // 1. Arrow relay
 $$("#retainers a.btn-ko:not(.ghost), #book a.btn-ko:not(.ghost)").forEach(el=>{
   el.classList.add("mi-arrow-relay");
   const box=span("mi-ar-box");
   box.append(span("mi-ar-a","→"),span("mi-ar-b","→"));
   el.appendChild(box);
 });

 // 2. Letter roll: the second copy sits below and rises into view.
 $$("#studio a.btn-ko.ghost, a.kick-skip, a.btn-ko.ghost[href=\"#services\"]").forEach(el=>{
   if(el.classList.contains("mi-letter-roll")) return;
   const text=el.textContent.trim();
   if(!text) return;
   el.classList.add("mi-letter-roll");
   el.setAttribute("aria-label",text);
   const wrap=span("mi-lr-wrap");
   [...text].forEach((ch,i)=>{
     const slot=span("mi-lr-char");
     slot.style.setProperty("--mi-delay",Math.min(i*28,250)+"ms");
     const track=span("mi-lr-track");
     const c=ch===" "?"\u00a0":ch;
     track.append(span("",c),span("",c));
     slot.append(track);wrap.append(slot);
   });
   el.replaceChildren(wrap);
 });

 // 3. Full-width fill
 $$("#klypkut a.btn-ko:not(.ghost)").forEach(el=>{
   el.classList.add("mi-square-fill");
   const label=document.createElement("span");
   label.className="mi-sf-label";
   label.textContent=el.textContent.trim();
   el.replaceChildren(label);
   el.append(span("mi-fill-arrow","→"));
 });

 // 4. Tracing line: explicit clockwise path beginning at the top-left.
 const traces=$$("#klypkut a.btn-ko.ghost");
 function drawTrace(el) {
   const w=el.offsetWidth,h=el.offsetHeight;
   if(!w||!h) return;
   const svg=el.querySelector(".mi-tl-svg"), path=svg.querySelector(".mi-tl-rect");
   const x=1,y=1,R=w-1,B=h-1;
   const computed=parseFloat(getComputedStyle(el).borderTopLeftRadius)||0;
   const r=Math.min(computed,(R-x)/2,(B-y)/2);
   let d;
   if(r>0) {
     const k=r*Math.SQRT1_2;
     const sx=x+r-k,sy=y+r-k;
     d=`M ${sx} ${sy} A ${r} ${r} 0 0 1 ${x+r} ${y} H ${R-r} A ${r} ${r} 0 0 1 ${R} ${y+r} V ${B-r} A ${r} ${r} 0 0 1 ${R-r} ${B} H ${x+r} A ${r} ${r} 0 0 1 ${x} ${B-r} V ${y+r} A ${r} ${r} 0 0 1 ${sx} ${sy} Z`;
   } else {
     d=`M ${x} ${y} H ${R} V ${B} H ${x} Z`;
   }
   svg.setAttribute("viewBox",`0 0 ${w} ${h}`);
   path.setAttribute("d",d);
 }
 traces.forEach(el=>{
   el.classList.add("mi-trace-line");
   const svg=svgEl("svg",{"class":"mi-tl-svg","aria-hidden":"true",preserveAspectRatio:"none"});
   svg.append(svgEl("path",{"class":"mi-tl-rect",pathLength:100}));
   el.append(svg);
   drawTrace(el);
 });
 if("ResizeObserver" in window) {
   const ro=new ResizeObserver(entries=>entries.forEach(e=>drawTrace(e.target)));
   traces.forEach(el=>ro.observe(el));
 } else window.addEventListener("resize",()=>traces.forEach(drawTrace));

 // 5. Card lift; only the inner arrow rotates.
 $$(".price-card:not(.lead)").forEach(el=>{
   el.classList.add("mi-lift-tilt");
   if(!el.matches("a,button,[tabindex]") && !el.querySelector("a,button,[tabindex]")) el.setAttribute("tabindex","0");
   const badge=span("mi-lt-badge");
   badge.append(span("","→"));
   el.append(badge);
 });

 // 6. Closing brackets — moved from tall lead card to compact #studio primary CTA.
 $$("#studio a.btn-ko:not(.ghost)").forEach(el=>{
   el.classList.add("mi-brackets");
   if(!el.matches("a,button,[tabindex]") && !el.querySelector("a,button,[tabindex]")) el.setAttribute("tabindex","0");
   ["tl","tr","bl","br"].forEach(pos=>el.append(span("mi-br mi-br-"+pos)));
 });

 // 7. Copy button expands toward the left; its right edge stays fixed.
 // Respects data-default-label / data-sent-label, shows copied address, and adds selectable fallback if clipboard fails.
 $$(".mi-to-sent").forEach(btn=>{
   const value=btn.getAttribute("data-copy")||"kickedopen@gmail.com";
   const defaultLabel=(btn.getAttribute("data-default-label")||btn.textContent||"Copy email").trim();
   const rawSent=(btn.getAttribute("data-sent-label")||"Copied").trim();
   const sentLabel=rawSent.includes(value)?rawSent:`${rawSent} · ${value}`;
   btn.innerHTML='<span class="mi-sent-icon" aria-hidden="true"><svg class="mi-sent-arrow" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8h10M9 4l4 4-4 4"/></svg><svg class="mi-sent-check" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3.2 8.4l3.1 3.1 6.5-6.8"/></svg></span><span class="mi-sent-label"></span>';
   const label=btn.querySelector(".mi-sent-label");
   label.textContent=defaultLabel;
   const slot=document.createElement("span");
   slot.className="mi-sent-slot";
   btn.before(slot);slot.append(btn);
   const fallbackWrap=document.createElement("span");
   fallbackWrap.className="mi-copy-fallback";
   fallbackWrap.hidden=true;
   const fallbackInput=document.createElement("input");
   fallbackInput.type="text";
   fallbackInput.readOnly=true;
   fallbackInput.value=value;
   fallbackInput.setAttribute("aria-label","Email address to copy");
   fallbackWrap.append(fallbackInput);
   slot.after(fallbackWrap);
   const status=document.createElement("span");
   status.className="mi-sr";status.setAttribute("role","status");status.setAttribute("aria-live","polite");
   fallbackWrap.after(status);

   let timer=null, animation=null, busy=false;
   let widths={start:0,end:0};
   function measure(text) {
     const previous=label.textContent;
     label.textContent=text;
     btn.style.width="max-content";
     const w=Math.ceil(btn.getBoundingClientRect().width);
     label.textContent=previous;
     return w;
   }
   function layout() {
     if(animation){animation.cancel();animation=null;}
     const start=measure(defaultLabel);
     const end=Math.max(measure(sentLabel),start+28);
     widths={start,end};
     const available=slot.parentElement.clientWidth||end;
     widths.start=Math.min(start,available);
     widths.end=Math.min(end,available);
     slot.style.width=widths.end+"px";
     btn.style.width=(btn.classList.contains("is-sent")?widths.end:widths.start)+"px";
   }
   function setState(sent) {
     const from=btn.getBoundingClientRect().width;
     if(animation){animation.cancel();animation=null;}
     btn.classList.toggle("is-sent",sent);
     label.textContent=sent?sentLabel:defaultLabel;
     const to=sent?widths.end:widths.start;
     btn.style.width=to+"px";
     if(!reduced() && btn.animate) {
       const spring=getComputedStyle(document.documentElement).getPropertyValue("--mi-spring").trim()||"ease-out";
      // v4.3/v3.3: one spring segment; cap the spring's 16.8% overshoot at 6px (0 if the sent button already fills its row)
      // and at the room left of the button inside the viewport / its container, so it never clips or covers a sibling.
      const delta=to-from;
      let budget=to>=(slot.parentElement.clientWidth||to)-1?0:6;
      if(sent && delta>0){
        const rect=btn.getBoundingClientRect();
        const par=slot.parentElement, pr=par.getBoundingClientRect(), pcs=getComputedStyle(par);
        // room is measured to the viewport edge (the slot doesn't clip), minus a 2px margin
        let leftLimit=2;
        for(let a=par;a&&a!==document.body;a=a.parentElement){const ox=getComputedStyle(a).overflowX;if(ox!=="visible"){leftLimit=Math.max(leftLimit,a.getBoundingClientRect().left+2) /* overflow clips at the padding edge, so the padding area is usable */;break;}}
        let room=rect.right-leftLimit-to;
        for(const sib of par.children){
          if(sib===slot||sib===fallbackWrap||sib===status||sib.contains(slot)) continue;
          const sb=sib.getBoundingClientRect();
          if(sb.width>2 && sb.height>2 && sb.right<=rect.right+0.5 && sb.bottom>rect.top && sb.top<rect.bottom) room=Math.min(room,rect.right-sb.right-4);
        }
        budget=Math.max(0,Math.min(budget,room));
      }
      const widthSpring=sent && delta>0 && spring.startsWith("linear(")
        ? spring.replace(/^linear\(|\)$/g,"").split(",").map(part=>{
            const bits=part.trim().split(/\s+/);
            const n=Number(bits[0]);
            bits[0]=String(n>1?+(1+(n-1)*Math.min(1,budget/(0.168*delta))).toFixed(4):n);
            return bits.join(" ");
          })
        : null;
      animation=btn.animate(
        [{width:from+"px"},{width:to+"px"}],
        {duration:460,easing:widthSpring?"linear("+widthSpring.join(",")+")":spring}
      );
     }
   }
   async function fallbackCopy() {
     const previous=document.activeElement;
     const ta=document.createElement("textarea");
     ta.value=value;ta.style.position="fixed";ta.style.opacity="0";ta.setAttribute("readonly","");
     document.body.append(ta);ta.select();
     let ok=false;
     try{ok=document.execCommand("copy");}catch{}
     ta.remove();
     if(previous && previous.focus) previous.focus({preventScroll:true});
     return ok;
   }
   btn.addEventListener("click",async()=>{
     if(busy)return;
     busy=true;
     let ok=false;
     try {
       if(navigator.clipboard && navigator.clipboard.writeText){await navigator.clipboard.writeText(value);ok=true;}
       else ok=await fallbackCopy();
     }catch{ok=await fallbackCopy();}
     busy=false;
     clearTimeout(timer);
     if(ok) {
       fallbackWrap.hidden=true;
       setState(true);
       status.textContent="Email address copied: "+value;
       timer=setTimeout(()=>{setState(false);status.textContent="";},2600);
     } else {
       fallbackWrap.hidden=false;
       fallbackInput.focus({preventScroll:true});
       fallbackInput.select();
       status.textContent="Clipboard unavailable. Select and copy: "+value;
     }
   });
   layout();
   window.addEventListener("resize",layout,{passive:true});
   if(document.fonts && document.fonts.ready) document.fonts.ready.then(layout);
 });

 // Shared selection indicator
 function setupSelection(group, items, initial) {
   group.classList.add("mi-hop-group");
   const pill=span("mi-hop-pill");
   group.prepend(pill);
   let active=initial;
   items.forEach(item=>{
     item.classList.add("mi-hop-item");
     const tip=span("mi-selected","Selected");
     item.append(tip);
   });
   function update(index, opts={}) {
     const item=items[index];
     if(!item)return;
     const {hop=false,show=false,instant=false}=opts;
     active=index;
     items.forEach((it,i)=>{
       it.classList.toggle("is-active",i===index);
       it.querySelector(".mi-selected").classList.toggle("is-visible",i===index && show);
       if(i!==index || !hop && opts.stopHop) it.classList.remove("is-hopping");
     });
     if(instant) pill.style.transition="none";
     let x=0,y=0,node=item;
     while(node && node!==group){x+=node.offsetLeft;y+=node.offsetTop;node=node.offsetParent;}
     if(node!==group){
       const a=item.getBoundingClientRect(),b=group.getBoundingClientRect();
       x=a.left-b.left-group.clientLeft;y=a.top-b.top-group.clientTop;
     }
     pill.style.transform=`translate(${x}px,${y}px)`;
     pill.style.width=item.offsetWidth+"px";
     pill.style.height=item.offsetHeight+"px";
     pill.dataset.motion=opts.scroll?"glide":hop?"hop":"sync";
     if(instant){void pill.offsetWidth;pill.style.transition="";}
     if(hop && !reduced()){
       item.classList.remove("is-hopping");
       void item.offsetWidth;
       item.classList.add("is-hopping");
     }
   }
   items.forEach(item=>item.addEventListener("animationend",e=>{
     if(e.target===item && e.animationName==="miHopBounce") item.classList.remove("is-hopping");
   }));
   update(active,{instant:true});
   if("ResizeObserver" in window){
     const ro=new ResizeObserver(()=>{
       const current=items[active];
       const visible=current.querySelector(".mi-selected").classList.contains("is-visible");
       update(active,{show:visible,instant:true});
     });
     ro.observe(group);
   }
   window.addEventListener("resize",()=>update(active,{instant:true,show:items[active].querySelector(".mi-selected").classList.contains("is-visible")}),{passive:true});
   return {update,get active(){return active;}};
 }

 // 8. Retainer offer board
 const grid=document.querySelector(".console-grid");
 if(grid){
   const items=[...grid.children].filter(c=>c.tagName==="DIV");
   if(items.length){
     const selection=setupSelection(grid,items,0);
     items.forEach((it,i)=>{
       it.setAttribute("role","button");it.setAttribute("tabindex","0");
       it.setAttribute("aria-pressed",String(i===0));
       const select=()=>{
         items.forEach((el,j)=>el.setAttribute("aria-pressed",String(j===i)));
         selection.update(i,{hop:true,show:true});
       };
       it.addEventListener("click",select);
       it.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();select();}});
     });
   }
 }

 // 9. FAQ height animation
 const faq=document.querySelector("#questions .faq-ko");
 if(faq){
   faq.classList.add("mi-accordion");
   $$("article",faq).forEach((art,i)=>{
     const h3=art.querySelector("h3"),p=art.querySelector("p");
     if(!h3||!p)return;
     const btn=document.createElement("button");
     btn.type="button";btn.className="mi-acc-trigger";
     btn.setAttribute("aria-expanded",String(i===0));
     btn.setAttribute("aria-controls","ko-faq-panel-"+i);
     const q=document.createElement("span");q.textContent=h3.textContent.trim();
     const icon=svgEl("svg",{"class":"mi-plus-icon",viewBox:"0 0 20 20",fill:"none",stroke:"currentColor","stroke-width":"1.6","stroke-linecap":"round","aria-hidden":"true"});
     icon.append(svgEl("path",{d:"M4 10h12M10 4v12"}));
     btn.append(q,icon);
     const panel=document.createElement("div");
     panel.className="mi-acc-panel";panel.id="ko-faq-panel-"+i;
     const inner=document.createElement("div");inner.className="mi-acc-panel-inner";
     inner.append(p);panel.append(inner);
     h3.replaceChildren(btn);
     art.appendChild(panel);
   });
 }
 if(faq){
   $$(".mi-acc-trigger",faq).forEach(btn=>{
     const panel=document.getElementById(btn.getAttribute("aria-controls"));
     if(!panel)return;
     const inner=panel.querySelector(".mi-acc-panel-inner");
     panel.hidden=false;
     // Closed panels use hidden="until-found" so browser find-in-page can reach the answer;
     // beforematch opens the panel. Height animation is kept for click open/close.
     let hideTimer=null;
     const hideClosed=()=>{
       hideTimer=null;
       if(btn.getAttribute("aria-expanded")!=="true") panel.setAttribute("hidden","until-found");
     };
     const sync=()=>{
       const open=btn.getAttribute("aria-expanded")==="true";
       panel.classList.toggle("is-open",open);
       panel.inert=false; // v4.2: inert blocks find-in-page; closed panels are hidden with hidden="until-found" instead
       panel.setAttribute("aria-hidden",String(!open));
       clearTimeout(hideTimer);hideTimer=null;
       if(open) panel.removeAttribute("hidden");
     };
     const scheduleHide=instant=>{
       if(btn.getAttribute("aria-expanded")==="true") return;
       if(instant||reduced()){hideClosed();return;}
       hideTimer=setTimeout(hideClosed,420);
     };
     panel.addEventListener("transitionend",e=>{
       if(e.target===panel && e.propertyName==="height" && btn.getAttribute("aria-expanded")!=="true"){clearTimeout(hideTimer);hideClosed();}
     });
     panel.addEventListener("beforematch",()=>{
       clearTimeout(hideTimer);hideTimer=null;
       panel.removeAttribute("hidden");
       btn.setAttribute("aria-expanded","true");
       sync();setHeight(true);
     });
     const setHeight=instant=>{
       const open=btn.getAttribute("aria-expanded")==="true";
       if(instant) panel.style.transition="none";
       panel.style.height=open?inner.scrollHeight+"px":"0px";
       if(instant){void panel.offsetHeight;panel.style.transition="";}
     };
     sync();setHeight(true);hideClosed();
     btn.addEventListener("click",()=>{
       const open=btn.getAttribute("aria-expanded")!=="true";
       clearTimeout(hideTimer);hideTimer=null;
       panel.removeAttribute("hidden");
       panel.style.height=panel.getBoundingClientRect().height+"px";
       void panel.offsetHeight;
       btn.setAttribute("aria-expanded",String(open));
       sync();setHeight(reduced());
       scheduleHide(reduced());
     });
     if("ResizeObserver" in window){
       let last=0;
       new ResizeObserver(()=>{
         const h=inner.getBoundingClientRect().height;
         if(Math.abs(h-last)<.5)return;
         last=h;
         if(btn.getAttribute("aria-expanded")==="true") panel.style.height=inner.scrollHeight+"px";
       }).observe(inner);
     }
   });
 }

 // 10. Pen underline
 $$(".site-header nav a, .site-footer a").forEach(a=>a.classList.add("mi-pen-link"));

 // 11. Dual-stroke 28px cursor ring
 {
   const ring=document.createElement("div");
   ring.className="mi-cursor-ring";ring.setAttribute("aria-hidden","true");
   const svg=svgEl("svg",{viewBox:"0 0 28 28"});
   const outer=svgEl("circle",{"class":"mi-cr-outer",cx:14,cy:14,r:12,pathLength:100});
   const inner=svgEl("circle",{"class":"mi-cr-inner",cx:14,cy:14,r:12,pathLength:100});
   svg.append(outer,inner);ring.append(svg);
   let mx=-100,my=-100,rx=-100,ry=-100,visible=false,raf=0;
   const targets='a,button,[role="button"],.price-card,.facade,.mi-lift-tilt,.mi-brackets';
   const enabled=()=>pointer.matches&&!reduced();
   function tick(){
     raf=0;
     if(!enabled())return;
     rx+=(mx-rx)*.2;ry+=(my-ry)*.2;
     ring.style.transform=`translate3d(${rx.toFixed(1)}px,${ry.toFixed(1)}px,0)`;
     if(Math.abs(mx-rx)>.1||Math.abs(my-ry)>.1)raf=requestAnimationFrame(tick);
   }
   function show(x,y,target,immediate=false){
     if(!enabled())return;
     if(!ring.isConnected)document.body.append(ring);
     mx=x;my=y;
     if(!visible||immediate){rx=x;ry=y;}
     visible=true;ring.classList.add("is-visible");
     ring.classList.toggle("is-active",!!(target&&target.closest&&target.closest(targets)));
     if(!raf)raf=requestAnimationFrame(tick);
   }
   function refresh(){
     if(enabled()){if(!ring.isConnected)document.body.append(ring);}
     else{ring.remove();visible=false;ring.classList.remove("is-visible","is-active");if(raf)cancelAnimationFrame(raf);raf=0;}
   }
   window.addEventListener("pointermove",e=>{
     if(e.pointerType==="touch")return;
     if(!pointer.matches)return;
     show(e.clientX,e.clientY,e.target);
   },{passive:true});
   document.addEventListener("focusin",e=>{
     const el=e.target;
     if(el instanceof HTMLElement && el.matches(":focus-visible")){
       const b=el.getBoundingClientRect();
       show(b.right-8,b.top+8,el,true);
     }
   });
   document.addEventListener("focusout",()=>{
     if(enabled())ring.classList.remove("is-active");
   });
   document.documentElement.addEventListener("mouseleave",()=>{
     ring.classList.remove("is-visible");visible=false;
   });
   motion.addEventListener("change",refresh);
   pointer.addEventListener("change",refresh);
   refresh();
 }
})();
