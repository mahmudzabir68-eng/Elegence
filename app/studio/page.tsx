import Link from 'next/link'
import {db} from '../db'
import Estimator from './estimator'
export const dynamic='force-dynamic'
export default async function Studio(){
 const rates=(await db.query('select service,taka from rates order by service')).rows
 return <main className="wrap inner"><Link href="/" className="back">← Elegence</Link><small>Design studio · Sample interior</small><div className="split"><img src="/room3.webp" alt="Walnut writing desk and open shelves in a sample study"/><div><h1>Interiors &amp; Exteriors</h1><Estimator rates={rates}/></div></div></main>
}
