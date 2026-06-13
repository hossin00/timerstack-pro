import { useState, useEffect, useRef } from 'react';
import { Clock, Plus, Play, Pause, RotateCcw, Trash2, X } from 'lucide-react';
const C='#f59e0b';
interface Timer { id:string; name:string; totalSecs:number; remaining:number; running:boolean; color:string; }
const COLORS=['#f59e0b','#ef4444','#3b82f6','#10b981','#8b5cf6','#ec4899'];
const PRESETS=[{name:'Pomodoro',secs:25*60},{name:'Short Break',secs:5*60},{name:'Long Break',secs:15*60},{name:'Cooking',secs:10*60},{name:'Egg Timer',secs:3*60},{name:'1 Hour',secs:3600}];

export default function App() {
  const [timers,setTimers]=useState<Timer[]>([]);
  const [showAdd,setShowAdd]=useState(false);
  const [form,setForm]=useState({name:'',mins:'',secs:'',color:C});
  const intervalRef=useRef<ReturnType<typeof setInterval>|null>(null);

  useEffect(()=>{
    intervalRef.current=setInterval(()=>{
      setTimers(prev=>prev.map(t=>{
        if(!t.running||t.remaining<=0)return t;
        const next=t.remaining-1;
        if(next<=0){
          try{new Audio('data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAA').play();}catch{}
          return{...t,remaining:0,running:false};
        }
        return{...t,remaining:next};
      }));
    },1000);
    return ()=>{if(intervalRef.current)clearInterval(intervalRef.current)};
  },[]);

  const toggle=(id:string)=>setTimers(ts=>ts.map(t=>t.id===id?{...t,running:!t.running}:t));
  const reset=(id:string)=>setTimers(ts=>ts.map(t=>t.id===id?{...t,remaining:t.totalSecs,running:false}:t));
  const remove=(id:string)=>setTimers(ts=>ts.filter(t=>t.id!==id));

  const addTimer=(name:string,secs:number,color:string)=>{
    const t:Timer={id:crypto.randomUUID(),name,totalSecs:secs,remaining:secs,running:false,color};
    setTimers(prev=>[...prev,t]);
    setShowAdd(false);
    setForm({name:'',mins:'',secs:'',color:C});
  };

  const fmt=(s:number)=>{
    const h=Math.floor(s/3600);
    const m=Math.floor((s%3600)/60);
    const sec=s%60;
    if(h>0)return h+':'+m.toString().padStart(2,'0')+':'+sec.toString().padStart(2,'0');
    return m.toString().padStart(2,'0')+':'+sec.toString().padStart(2,'0');
  };

  return (
    <div style={{minHeight:'100vh',background:'#080600',display:'flex',flexDirection:'column'}}>
      <header style={{padding:'16px 20px',borderBottom:`1px solid ${C}20`,display:'flex',alignItems:'center',justifyContent:'space-between'}}>
        <div style={{display:'flex',alignItems:'center',gap:'10px'}}>
          <div style={{width:'36px',height:'36px',borderRadius:'10px',background:`linear-gradient(135deg,${C},#d97706)`,display:'flex',alignItems:'center',justifyContent:'center',boxShadow:`0 4px 14px ${C}30`}}><Clock size={16} color="white"/></div>
          <div style={{fontWeight:'700',fontSize:'16px',color:'white'}}>TimerStack Pro</div>
        </div>
        <button onClick={()=>setShowAdd(true)} style={{display:'flex',alignItems:'center',gap:'5px',padding:'8px 14px',borderRadius:'9px',background:C,border:'none',color:'white',fontSize:'13px',fontWeight:'600',cursor:'pointer',fontFamily:'Inter',boxShadow:`0 4px 12px ${C}30`}}>
          <Plus size={13}/> Add Timer
        </button>
      </header>
      <div style={{flex:1,overflow:'auto',padding:'16px 20px'}}>
        {timers.length===0?(
          <div style={{textAlign:'center',padding:'60px 20px'}}>
            <div style={{fontSize:'52px',marginBottom:'16px'}}>⏰</div>
            <h3 style={{fontSize:'20px',fontWeight:'700',color:'white',marginBottom:'8px'}}>No timers yet</h3>
            <p style={{color:`${C}60`,fontSize:'14px',lineHeight:'1.6',maxWidth:'240px',margin:'0 auto 24px'}}>Run multiple timers simultaneously for cooking, work, exercise and more.</p>
            <button onClick={()=>setShowAdd(true)} style={{padding:'12px 24px',borderRadius:'10px',background:C,border:'none',color:'white',fontSize:'14px',fontWeight:'600',cursor:'pointer',fontFamily:'Inter'}}>Add first timer</button>
          </div>
        ):(
          <div style={{display:'flex',flexDirection:'column',gap:'10px'}}>
            {timers.map(t=>{
              const pct=t.totalSecs>0?((t.totalSecs-t.remaining)/t.totalSecs)*100:0;
              const done=t.remaining<=0;
              return <div key={t.id} style={{background:'#100a00',border:`1px solid ${done?t.color:t.color+'30'}`,borderRadius:'14px',padding:'16px',opacity:done?0.8:1}}>
                <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:'10px'}}>
                  <span style={{color:done?t.color:'white',fontSize:'14px',fontWeight:'500'}}>{t.name}{done?' ✓':''}</span>
                  <button onClick={()=>remove(t.id)} style={{padding:'4px',background:'none',border:'none',cursor:'pointer',color:`${C}40`}}><Trash2 size={12}/></button>
                </div>
                <div style={{height:'6px',background:'#1a1000',borderRadius:'3px',overflow:'hidden',marginBottom:'12px'}}>
                  <div style={{width:`${pct}%`,height:'100%',background:t.color,borderRadius:'3px',transition:'width 1s linear'}}/>
                </div>
                <div style={{display:'flex',alignItems:'center',justifyContent:'space-between'}}>
                  <span style={{fontSize:'36px',fontWeight:'700',color:done?t.color:'white',fontFamily:'"Courier New",monospace',letterSpacing:'-1px'}}>{fmt(t.remaining)}</span>
                  <div style={{display:'flex',gap:'8px'}}>
                    <button onClick={()=>reset(t.id)} style={{width:'36px',height:'36px',borderRadius:'50%',background:`${t.color}15`,border:`1px solid ${t.color}30`,color:t.color,cursor:'pointer',display:'flex',alignItems:'center',justifyContent:'center'}}>
                      <RotateCcw size={14}/>
                    </button>
                    <button onClick={()=>toggle(t.id)} disabled={done} style={{width:'48px',height:'48px',borderRadius:'50%',background:done?'#1a1000':t.running?`${t.color}30`:t.color,border:t.running?`2px solid ${t.color}`:'none',color:done?`${t.color}40`:'white',cursor:done?'not-allowed':'pointer',display:'flex',alignItems:'center',justifyContent:'center',boxShadow:(!done&&!t.running)?`0 4px 14px ${t.color}40`:'none'}}>
                      {t.running?<Pause size={20}/>:<Play size={20}/>}
                    </button>
                  </div>
                </div>
              </div>;
            })}
          </div>
        )}
      </div>

      {showAdd&&(
        <div style={{position:'fixed',inset:0,background:'#00000080',zIndex:50,display:'flex',alignItems:'flex-end'}} onClick={e=>e.target===e.currentTarget&&setShowAdd(false)}>
          <div style={{width:'100%',background:'#100a00',borderRadius:'20px 20px 0 0',border:`1px solid ${C}20`,padding:'24px',maxHeight:'80vh',overflowY:'auto'}}>
            <div style={{width:'36px',height:'3px',background:'#1a1000',borderRadius:'2px',margin:'0 auto 20px'}}/>
            <div style={{display:'flex',justifyContent:'space-between',marginBottom:'16px'}}>
              <h3 style={{color:'white',fontSize:'16px',fontWeight:'700',fontFamily:'Inter'}}>New Timer</h3>
              <button onClick={()=>setShowAdd(false)} style={{background:'none',border:'none',cursor:'pointer',color:`${C}60`}}><X size={16}/></button>
            </div>
            <div style={{marginBottom:'16px'}}>
              <div style={{fontSize:'11px',color:`${C}60`,fontWeight:'600',marginBottom:'8px',textTransform:'uppercase'}}>PRESETS</div>
              <div style={{display:'flex',flexWrap:'wrap',gap:'6px'}}>
                {PRESETS.map(p=><button key={p.name} onClick={()=>addTimer(p.name,p.secs,C)} style={{padding:'6px 12px',borderRadius:'20px',border:`1px solid ${C}30`,background:`${C}10`,color:C,fontSize:'12px',cursor:'pointer',fontFamily:'Inter'}}>{p.name}</button>)}
              </div>
            </div>
            <div style={{borderTop:`1px solid ${C}20`,paddingTop:'16px',display:'flex',flexDirection:'column',gap:'10px'}}>
              <input value={form.name} onChange={e=>setForm({...form,name:e.target.value})} placeholder="Timer name"
                style={{width:'100%',background:'#080600',border:`1px solid ${C}20`,borderRadius:'10px',padding:'11px 14px',color:'white',fontSize:'14px',outline:'none',fontFamily:'Inter'}}/>
              <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'8px'}}>
                <input type="number" value={form.mins} onChange={e=>setForm({...form,mins:e.target.value})} placeholder="Minutes"
                  style={{width:'100%',background:'#080600',border:`1px solid ${C}20`,borderRadius:'10px',padding:'11px 14px',color:'white',fontSize:'14px',outline:'none',fontFamily:'Inter'}}/>
                <input type="number" value={form.secs} onChange={e=>setForm({...form,secs:e.target.value})} placeholder="Seconds"
                  style={{width:'100%',background:'#080600',border:`1px solid ${C}20`,borderRadius:'10px',padding:'11px 14px',color:'white',fontSize:'14px',outline:'none',fontFamily:'Inter'}}/>
              </div>
              <div style={{display:'flex',gap:'6px'}}>{COLORS.map(c=><button key={c} onClick={()=>setForm({...form,color:c})} style={{width:'28px',height:'28px',borderRadius:'50%',background:c,border:`2px solid ${form.color===c?'white':c+'60'}`,cursor:'pointer'}}/>)}</div>
              <button onClick={()=>{const s=(+form.mins||0)*60+(+form.secs||0);if(s>0&&form.name.trim())addTimer(form.name.trim(),s,form.color);}} style={{padding:'14px',borderRadius:'12px',background:C,border:'none',color:'white',fontSize:'15px',fontWeight:'700',cursor:'pointer',fontFamily:'Inter'}}>Start Timer</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}