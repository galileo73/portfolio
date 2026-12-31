import { useEffect, useRef } from "react";

type Props={animated:boolean;paths:boolean;zoom:boolean};
const SIZE=224,TW=512,TH=256,TAU=Math.PI*2;
const wrap=(v:number)=>((v%1)+1)%1;

// CPU texture projection: no WebGL context is required. The same local imagery
// is used by the main renderer. All labels and controls remain HTML, not artwork.
export default function CompatibleOrbitalScene({animated,paths,zoom}:Props){
  const host=useRef<HTMLDivElement>(null);
  const props=useRef({animated,paths,zoom});
  const wake=useRef<()=>void>(()=>{});
  useEffect(()=>{props.current={animated,paths,zoom};wake.current();},[animated,paths,zoom]);
  useEffect(()=>{
    const el=host.current;if(!el)return;
    const canvas=document.createElement("canvas");
    const ctx=canvas.getContext("2d");if(!ctx)return;
    const sphere=document.createElement("canvas");sphere.width=sphere.height=SIZE;
    const sc=sphere.getContext("2d");if(!sc)return;
    canvas.setAttribute("aria-hidden","true");el.appendChild(canvas);
    const frameData=sc.createImageData(SIZE,SIZE);
    const uv=new Float32Array(SIZE*SIZE),row=new Int32Array(SIZE*SIZE);
    const lighting=new Float32Array(SIZE*SIZE),rim=new Float32Array(SIZE*SIZE);
    row.fill(-1);
    for(let y=0;y<SIZE;y++)for(let x=0;x<SIZE;x++){
      const nx=(x+.5)/SIZE*2-1,ny=(y+.5)/SIZE*2-1,d=nx*nx+ny*ny,i=y*SIZE+x;
      if(d>1)continue;
      const nz=Math.sqrt(1-d);
      uv[i]=Math.atan2(nx,nz)/TAU+.5;
      row[i]=Math.min(TH-1,Math.max(0,Math.floor((Math.asin(ny)/Math.PI+.5)*TH)));
      lighting[i]=Math.max(.09,Math.min(1.13,.19+1.04*Math.max(0,-nx*.54-ny*.36+nz*.76)));
      rim[i]=Math.pow(1-nz,3.8);
    }
    let alive=true,visible=true,dirty=true,raf=0,last=0,phase=.06,cloudPhase=0,elapsed=0;
    let width=1,height=1,day:Uint8ClampedArray|null=null,clouds:Uint8ClampedArray|null=null;
    const load=(name:string,done:(data:Uint8ClampedArray)=>void)=>{
      const img=new Image();
      img.onload=()=>{
        if(!alive)return;
        const map=document.createElement("canvas");map.width=TW;map.height=TH;
        const m=map.getContext("2d",{willReadFrequently:true});if(!m)return;
        try{m.drawImage(img,0,0,TW,TH);done(m.getImageData(0,0,TW,TH).data);dirty=true;wake.current();}catch{/* keep static poster if local image is unreadable */}
      };
      img.onerror=()=>{};
      img.src="/visuals/earth/earth-"+name+"-2048.jpg";
      return img;
    };
    const images=[load("day",v=>{day=v;}),load("clouds",v=>{clouds=v;})];
    let seed=412;
    const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
    const stars=Array.from({length:135},()=>({x:rand(),y:rand(),a:.12+rand()*.45,r:.4+rand()*.6}));
    const satellite=(x:number,y:number,angle:number,scale:number)=>{
      ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(scale,scale);
      ctx.fillStyle="#101d30";ctx.strokeStyle="#708bad";ctx.lineWidth=.6;
      for(const sign of [-1,1]){
        const left=sign<0?-28:8;
        ctx.fillRect(left,-5,20,10);ctx.strokeRect(left,-5,20,10);
        ctx.strokeStyle="#364f78";for(let k=1;k<5;k++){ctx.beginPath();ctx.moveTo(left+k*4,-5);ctx.lineTo(left+k*4,5);ctx.stroke();}
        ctx.beginPath();ctx.moveTo(sign*8,0);ctx.lineTo(sign*4,0);ctx.stroke();
      }
      ctx.fillStyle="#b49b69";ctx.fillRect(-6,-6,12,12);
      ctx.fillStyle="#d2dbe3";ctx.fillRect(-6,-6,12,2);ctx.fillRect(-6,4,12,2);
      ctx.fillStyle="#c6d6e0";ctx.beginPath();ctx.ellipse(0,0,3.5,4,0,0,TAU);ctx.fill();ctx.restore();
    };
    const resize=()=>{
      width=Math.max(1,el.clientWidth);height=Math.max(1,el.clientHeight);
      const dpr=Math.min(window.devicePixelRatio||1,1.25);
      canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
      ctx.setTransform(dpr,0,0,dpr,0,0);dirty=true;wake.current();
    };
    const schedule=()=>{if(alive&&visible&&!document.hidden&&day&&!raf)raf=requestAnimationFrame(render);};
    const render=(now:number)=>{
      raf=0;if(!day||!visible||document.hidden)return;
      if(last&&now-last<65){schedule();return;}
      const dt=last?Math.min((now-last)/1000,.10):0;last=now;
      const {animated,paths,zoom}=props.current;
      if(!animated&&!dirty)return;
      if(animated){phase=wrap(phase+dt*.022);cloudPhase=wrap(cloudPhase+dt*.004);elapsed+=dt;}
      const out=frameData.data;
      for(let i=0;i<row.length;i++){
        if(row[i]<0)continue;
        const u=Math.floor(wrap(uv[i]+phase)*TW),p=(row[i]*TW+u)*4,o=i*4;
        const cl=clouds?clouds[(row[i]*TW+Math.floor(wrap(uv[i]+phase+cloudPhase)*TW))*4]/255*.52:0;
        const sh=lighting[i],gl=rim[i];
        out[o]=(day[p]*(1-cl)+240*cl)*sh+9*gl;
        out[o+1]=(day[p+1]*(1-cl)+243*cl)*sh+28*gl;
        out[o+2]=(day[p+2]*(1-cl)+250*cl)*sh+67*gl;
        out[o+3]=255;
      }
      sc.putImageData(frameData,0,0);
      ctx.fillStyle="#02070d";ctx.fillRect(0,0,width,height);
      for(const star of stars){ctx.fillStyle="rgba(176,207,230,"+star.a+")";ctx.beginPath();ctx.arc(star.x*width,star.y*height,star.r,0,TAU);ctx.fill();}
      const cx=width/2,cy=height/2,r=Math.min(width,height)*(zoom?.34:.27);
      const orbit=[{a:-.68,b:.54,phase:2.5},{a:.79,b:.62,phase:5.2}];
      if(paths){ctx.strokeStyle="#66849c55";ctx.lineWidth=1;for(const o of orbit){ctx.beginPath();ctx.ellipse(cx,cy,r*1.52,r*o.b,o.a,0,TAU);ctx.stroke();}}
      const halo=ctx.createRadialGradient(cx,cy,r*.89,cx,cy,r*1.12);halo.addColorStop(0,"#3875b800");halo.addColorStop(.52,"#377bc75c");halo.addColorStop(1,"#377bc700");
      ctx.fillStyle=halo;ctx.fillRect(cx-r*1.15,cy-r*1.15,r*2.3,r*2.3);
      ctx.imageSmoothingEnabled=true;ctx.drawImage(sphere,cx-r,cy-r,r*2,r*2);
      for(const o of orbit){const a=o.phase+elapsed*.19,px=Math.cos(a)*r*1.52,py=Math.sin(a)*r*o.b;
        const x=cx+Math.cos(o.a)*px-Math.sin(o.a)*py,y=cy+Math.sin(o.a)*px+Math.cos(o.a)*py;
        if(Math.hypot(x-cx,y-cy)>r*.94||Math.sin(a)>0)satellite(x,y,o.a+a*.22,Math.max(.65,r/125));}
      el.dataset.ready="true";dirty=false;if(animated)schedule();
    };
    wake.current=()=>{dirty=true;schedule();};
    const ro=new ResizeObserver(resize);ro.observe(el);resize();
    const io=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;last=0;wake.current();});io.observe(el);
    const visibility=()=>{last=0;if(document.hidden){cancelAnimationFrame(raf);raf=0;}else wake.current();};
    document.addEventListener("visibilitychange",visibility);
    let pointer:number|null=null,prevX=0,prevY=0,horizontal=false;
    const down=(e:PointerEvent)=>{if(!e.isPrimary||(e.pointerType==="mouse"&&e.button!==0))return;pointer=e.pointerId;prevX=e.clientX;prevY=e.clientY;horizontal=e.pointerType!=="touch";try{el.setPointerCapture(e.pointerId);}catch{/* inactive pointer */}};
    const move=(e:PointerEvent)=>{if(pointer!==e.pointerId)return;const dx=e.clientX-prevX,dy=e.clientY-prevY;if(!horizontal){if(Math.abs(dx)<5||Math.abs(dx)<Math.abs(dy))return;horizontal=true;}phase=wrap(phase-dx/Math.max(150,width));prevX=e.clientX;prevY=e.clientY;wake.current();};
    const up=(e:PointerEvent)=>{if(pointer===e.pointerId){pointer=null;horizontal=false;}};
    el.addEventListener("pointerdown",down);el.addEventListener("pointermove",move);el.addEventListener("pointerup",up);el.addEventListener("pointercancel",up);el.addEventListener("lostpointercapture",up);
    return()=>{alive=false;wake.current=()=>{};cancelAnimationFrame(raf);ro.disconnect();io.disconnect();document.removeEventListener("visibilitychange",visibility);for(const img of images){img.onload=null;img.onerror=null;}el.removeEventListener("pointerdown",down);el.removeEventListener("pointermove",move);el.removeEventListener("pointerup",up);el.removeEventListener("pointercancel",up);el.removeEventListener("lostpointercapture",up);canvas.remove();delete el.dataset.ready;};
  },[]);
  return <div ref={host} className="orbital-render orbital-compatible" aria-hidden="true"/>;
}
