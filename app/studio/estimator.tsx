'use client'
import {useState} from 'react'
import {money} from '../catalog'
export default function Estimator({rates}:{rates:{service:string,taka:number}[]}){
 const [index,setIndex]=useState(0),[area,setArea]=useState('200')
 const rate=rates[index]
 return <form onSubmit={e=>e.preventDefault()}><h2>Design estimate</h2><label>Service<select value={index} onChange={e=>setIndex(Number(e.target.value))}>{rates.map((r,i)=><option key={r.service} value={i}>{r.service}</option>)}</select></label><label>Area in square feet<input type="number" min="1" max="100000" value={area} onChange={e=>setArea(e.target.value)}/></label><p role="status">{rate&&+area>0&&+area<=100000?'Estimated design fee '+money(+area*rate.taka):'Enter an area from 1 to 100,000 sq ft.'}</p>{rate&&<p>Sample rate {money(rate.taka)} per sq ft. Materials and construction are priced separately.</p>}</form>
}
