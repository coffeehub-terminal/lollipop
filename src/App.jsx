import { useEffect, useState, useRef } from 'react'
import { supabase } from './supabase.js'
const SIZE = 1000
const TIERS = [
  { id:'small', label:'Small', price:1, w:1, h:1, note:'Message only, no link' },
  { id:'medium', label:'Medium', price:5, w:5, h:1, note:'Message + 1 link' },
  { id:'large', label:'Large', price:25, w:5, h:5, note:'Message + highlighted link' },
  { id:'xl', label:'XL', price:100, w:10, h:10, note:'Highlighted link + TOP DOG badge' },
]
export default function App(){
  const [pixels,setPixels]=useState([])
  const [showBuy,setShowBuy]=useState(false)
  const [tier,setTier]=useState(TIERS[0])
  const [name,setName]=useState('')
  const [message,setMessage]=useState('')
  const [link,setLink]=useState('')
  const [linkType,setLinkType]=useState('Instagram')
  const [file,setFile]=useState(null)
  const [preview,setPreview]=useState('')
  const [saving,setSaving]=useState(false)
  const [zoom,setZoom]=useState(1)
  const canvasRef=useRef(null)
  useEffect(()=>{ load() },[])
  async function load(){
    const { data } = await supabase.from('pixels').select('*').limit(5000)
    setPixels(data||[])
  }
  useEffect(()=>{
    const c=canvasRef.current; if(!c) return
    const ctx=c.getContext('2d')
    ctx.fillStyle='#FFF9F0'; ctx.fillRect(0,0,SIZE,SIZE)
    ctx.fillStyle='#FFE8F2'
    for(let y=0;y<SIZE;y+=10) for(let x=0;x<SIZE;x+=10) ctx.fillRect(x,y,1,1)
    pixels.forEach(p=>{ ctx.fillStyle=p.color||'#FF8FAB'; ctx.fillRect(p.x,p.y,p.w||1,p.h||1) })
  },[pixels])
  async function claim(){
    if(!name || !file) return alert('Add dog name + photo')
    setSaving(true)
    try{
      const ext=file.name.split('.').pop()
      const path=`dogs/${Date.now()}-${name.replace(/\W/g,'')}.${ext}`
      const { error:upErr } = await supabase.storage.from('dog-photos').upload(path,file)
      if(upErr) throw upErr
      const { data:pub } = supabase.storage.from('dog-photos').getPublicUrl(path)
      const x=Math.floor(Math.random()*990), y=Math.floor(Math.random()*990)
      const { error } = await supabase.from('pixels').insert({ x,y,w:tier.w,h:tier.h,tier:tier.id,price:tier.price,dog_name:name,message:message.slice(0,140),link_url:link||null,link_type:linkType,photo_url:pub.publicUrl,color:'#FF8FAB',status:'claimed' })
      if(error) throw error
      alert(`Boom! ${name} is on the wall!`)
      setShowBuy(false); load()
    }catch(e){ alert(e.message) } finally{ setSaving(false) }
  }
  return <div className="min-h-screen">
    <header className="text-center pt-10 pb-4 px-4">
      <h1 className="font-black leading-none tracking-tighter" style={{fontSize:'clamp(72px, 13vw, 140px)'}}>
        <span style={{color:'#FF2E7E'}}>L</span><span style={{color:'#FF6B35'}}>O</span><span style={{color:'#FFC300'}}>L</span><span style={{color:'#2EC4B6'}}>L</span><span style={{color:'#7B5CFF'}}>I</span><span style={{color:'#FF2E7E'}}>P</span><span style={{color:'#FF6B35'}}>O</span><span style={{color:'#2EC4B6'}}>P</span>
      </h1>
      <p className="mt-3 text-lg">1,000,000 pixels. $1 = 1 pixel = 1 dog.</p>
      <p className="text-sm opacity-70">This is to build Lollipop Farm - a sanctuary for stray dogs.</p>
      <p className="text-xs mt-1 opacity-60">{pixels.length.toLocaleString()} claimed - {(1000000-pixels.length).toLocaleString()} left</p>
      <button onClick={()=>setShowBuy(true)} className="mt-4 bg-black text-white px-6 py-3 rounded-full font-bold">Buy Pixels - Put Your Dog On The Wall</button>
      <div className="mt-3 flex justify-center gap-2">
        <button onClick={()=>setZoom(z=>Math.max(0.5,z-0.5))} className="border px-3 py-1 rounded-full">-</button>
        <span className="px-2 py-1 text-sm">Zoom {zoom}x</span>
        <button onClick={()=>setZoom(z=>Math.min(8,z+0.5))} className="border px-3 py-1 rounded-full">+</button>
      </div>
    </header>
    <main className="max-w-[1100px] mx-auto px-3 pb-20">
      <div className="border-4 border-black rounded-2xl overflow-hidden bg-white shadow-xl" style={{height:'70vh',overflow:'auto'}}>
        <canvas ref={canvasRef} width={SIZE} height={SIZE} style={{width:`${SIZE*zoom}px`,height:`${SIZE*zoom}px`,imageRendering:'pixelated'}} />
      </div>
      <p className="text-center text-xs mt-3 opacity-60">Tap Buy Pixels to claim. Front = photo + name. Back = your message + 1 link.</p>
    </main>
    {showBuy && <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-50" onClick={()=>setShowBuy(false)}>
      <div className="bg-white rounded-3xl max-w-lg w-full p-6 max-h-[90vh] overflow-auto" onClick={e=>e.stopPropagation()}>
        <div className="flex justify-between"><h2 className="text-2xl font-black">Put your dog on the wall</h2><button onClick={()=>setShowBuy(false)}>X</button></div>
        <div className="grid grid-cols-4 gap-2 mt-4">
          {TIERS.map(t=><button key={t.id} onClick={()=>setTier(t)} className={`border-2 rounded-xl p-2 text-left ${tier.id===t.id?'border-black bg-pink-100':'border-gray-200'}`}><b>{t.label}</b><div>${t.price}</div><div className="text-[11px]">{t.w}x{t.h} px</div><div className="text-[11px] opacity-70">{t.note}</div></button>)}
        </div>
        <label className="block mt-4 text-sm font-bold">Dog photo - upload your own picture</label>
        <input type="file" accept="image/*" className="mt-1 w-full border rounded-xl p-2" onChange={e=>{const f=e.target.files[0]; setFile(f); setPreview(URL.createObjectURL(f))}} />
        {preview && <img src={preview} className="w-32 h-32 object-cover rounded-xl mt-2 border" />}
        <label className="block mt-3 text-sm font-bold">Dog nickname</label>
        <input value={name} onChange={e=>setName(e.target.value)} placeholder="e.g. Freddy" className="w-full border rounded-xl p-3 mt-1" />
        <label className="block mt-3 text-sm font-bold">Back message - max 140 chars</label>
        <textarea value={message} onChange={e=>setMessage(e.target.value.slice(0,140))} placeholder="Write anything..." className="w-full border rounded-xl p-3 mt-1" />
        <div className="text-xs text-right">{message.length}/140</div>
        {tier.id!=='small' && <><label className="block mt-2 text-sm font-bold">Link type</label>
        <select value={linkType} onChange={e=>setLinkType(e.target.value)} className="w-full border rounded-xl p-3 mt-1"><option>Instagram</option><option>TikTok</option><option>Website</option><option>Adoption page</option><option>No link</option></select>
        <label className="block mt-3 text-sm font-bold">1 link only</label>
        <input value={link} onChange={e=>setLink(e.target.value)} placeholder="https://..." className="w-full border rounded-xl p-3 mt-1" /></>}
        <button disabled={saving} onClick={claim} className="w-full bg-black text-white py-3 rounded-full font-bold mt-5">{saving?'Uploading...':`Claim for $${tier.price} - ${name||'Your dog'} on the wall`}</button>
        <p className="text-[11px] text-center mt-2 opacity-60">Stripe checkout comes in v2 via webhook. For now this saves the claim to Supabase.</p>
      </div>
    </div>}
  </div>
}
