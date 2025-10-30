import React, { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Input } from "../components/ui/input";
import { Badge } from "../components/ui/badge";
import { Plus, Loader2, Upload, Repeat, Info } from "lucide-react";

const MONTHS = ["Jan","Feb","Maa","Apr","Mei","Jun","Jul","Aug","Sep","Okt","Nov","Dec"];
const euro = (n)=>n.toLocaleString("nl-NL",{style:"currency",currency:"EUR"});
const sum = (a)=>a.reduce((x,y)=>x+y,0);
const obj = (def) => { const out={}; MONTHS.forEach(m=>out[m]=def); return out; };
const notesObj = (def) => { const out={}; MONTHS.forEach(m=>out[m]=def); return out; };

// Mock memory adapter
const MemoryAdapter = () => {
  let rows = [
    { id: "r1", client: "Geurklei", category: "hosting", amounts: { ...obj(0), Jan:24, Feb:24, Maa:24 }, notes: notesObj("") },
    { id: "r2", client: "SLIM Vooruit", category: "subscription", amounts: { ...obj(0), Jan:1000, Feb:1000, Mei:1000 }, notes: notesObj("") }
  ];
  return {
    load: async () => ({ rows }),
    upsert: async (r) => { const i = rows.findIndex(x=>x.id===r.id); if(i>=0) rows[i]=r; },
    create: async (r) => { const n={...r,id:`r${Math.random().toString(36).slice(2,8)}`}; rows.push(n); return n; }
  };
};

const rowYearTotal = (r)=> sum(MONTHS.map(m=>r.amounts[m]||0));
const categoryRows = (rows,c)=> rows.filter(r=>r.category===c);
const totalsFor = (rows)=>{ const p=obj(0); rows.forEach(r=>MONTHS.forEach(m=>{p[m]+=r.amounts[m]||0})); return { perMonth:p, perYear:sum(Object.values(p)) }; };

function MoneyCell({ value, onCommit, note, onNote }){
  const [v,setV]=useState(value===0?"":String(value));
  const [show,setShow]=useState(false);
  const [n,setN]=useState(note||"");
  useEffect(()=>{ setV(value===0?"":String(value)); setN(note||""); },[value,note]);
  return (
    <div className="relative">
      <Input className="h-8 text-right pr-6" placeholder="-" value={v}
        onChange={(e)=>setV(e.target.value)}
        onBlur={()=>onCommit(Number((v||"0").replace(",","."))||0)}
      />
      <Button variant="ghost" size="xs" className="absolute right-0 top-0 h-8 w-6" onClick={()=>setShow(!show)} aria-label="Note">
        <Info className="h-3 w-3 text-slate-500"/>
      </Button>
      {show && (
        <div className="absolute bg-white border rounded-md p-2 shadow-lg z-20 top-9 right-0 w-40">
          <textarea className="w-full text-xs border rounded p-1" value={n} onChange={(e)=>setN(e.target.value)} />
          <div className="flex justify-end gap-1 mt-1">
            <Button size="xs" variant="secondary" onClick={()=>setShow(false)}>Close</Button>
            <Button size="xs" onClick={()=>{ onNote(n); setShow(false); }}>Save</Button>
          </div>
        </div>
      )}
    </div>
  );
}

function Section({ title, cat, rows, onRowChange, onAddRow }){
  const totals=totalsFor(rows);
  const [client,setClient]=useState("");
  return (
    <Card className="shadow-sm">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>{title}</span>
          <div className="flex items-center gap-2">
            <Input className="w-36" placeholder="Klant" value={client} onChange={(e)=>setClient(e.target.value)} />
            <Button size="sm" onClick={()=>{ if(client){ onAddRow(cat,client); setClient(""); }}}>
              <Plus className="h-4 w-4 mr-1"/>Rij toevoegen
            </Button>
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="overflow-auto">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="bg-slate-100 font-semibold text-center">
                <td></td>
                <td colSpan={3}>Q1</td><td colSpan={3}>Q2</td><td colSpan={3}>Q3</td><td colSpan={3}>Q4</td><td></td>
              </tr>
              <tr className="border-b bg-slate-50">
                <th className="text-left py-2 px-2 w-64">Klant</th>
                {MONTHS.map(m=>(<th key={m} className="text-right py-2 px-2 w-24">{m}</th>))}
                <th className="text-right py-2 px-2 w-28">Totaal</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(r=>(
                <motion.tr layout key={r.id} className="border-b">
                  <td className="py-2 px-2 font-medium">{r.client}</td>
                  {MONTHS.map(m=>(
                    <td key={m} className="py-2 px-2">
                      <MoneyCell
                        value={r.amounts[m]||0}
                        note={r.notes?.[m]||""}
                        onCommit={(n)=>onRowChange({ ...r, amounts:{ ...r.amounts, [m]: n } })}
                        onNote={(s)=>onRowChange({ ...r, notes:{ ...r.notes, [m]: s } })}
                      />
                    </td>
                  ))}
                  <td className="py-2 px-2 text-right font-medium">{euro(rowYearTotal(r))}</td>
                </motion.tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t font-semibold bg-slate-50">
                <td className="py-2 px-2">Totaal {title}</td>
                {MONTHS.map(m=>(<td key={m} className="py-2 px-2 text-right">{euro(totals.perMonth[m])}</td>))}
                <td className="py-2 px-2 text-right">{euro(totals.perYear)}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}

function BulkAddDialog({ open, onClose, onConfirm }){
  const [c,setC]=useState("hosting");
  const [client,setClient]=useState("");
  const [amount,setAmount]=useState(0);
  const [start,setStart]=useState("Jan");
  const [end,setEnd]=useState("Jan");
  const [error,setError]=useState("");

  useEffect(()=>{
    const si=MONTHS.indexOf(start), ei=MONTHS.indexOf(end);
    setError(si>ei ? "De startmaand moet vóór de eindmaand liggen." : "");
  },[start,end]);

  if(!open) return null;
  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white p-6 rounded-lg shadow-xl w-[500px] space-y-4">
        <h2 className="text-lg font-semibold">Herhaaldelijke invoer toevoegen</h2>
        <select className="border rounded px-2 py-1 w-full" value={c} onChange={(e)=>setC(e.target.value)}>
          <option value="hosting">Hosting Maintenance</option>
          <option value="subscription">Abonnementen</option>
          <option value="single">Single projecten</option>
        </select>
        <Input placeholder="Klant" value={client} onChange={(e)=>setClient(e.target.value)} />
        <Input placeholder="Bedrag (€)" type="number" value={amount} onChange={(e)=>setAmount(Number(e.target.value))} />
        <div className="flex gap-2 items-center">
          <select className="border rounded px-2 py-1 flex-1" value={start} onChange={(e)=>setStart(e.target.value)}>{MONTHS.map(m=><option key={m}>{m}</option>)}</select>
          <span>→</span>
          <select className="border rounded px-2 py-1 flex-1" value={end} onChange={(e)=>setEnd(e.target.value)}>{MONTHS.map(m=><option key={m}>{m}</option>)}</select>
        </div>
        {error && <p className="text-red-500 text-sm">{error}</p>}
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>Annuleren</Button>
          <Button disabled={!!error} onClick={()=>{ onConfirm(c,client,amount,start,end); onClose(); }}>
            <Repeat className="h-4 w-4 mr-1"/>Toevoegen
          </Button>
        </div>
      </div>
    </div>
  );
}

export default function FinanceSheetV5(){
  const adapter=useMemo(()=>MemoryAdapter(),[]);
  const [state,setState]=useState({rows:[]});
  const [loading,setLoading]=useState(true);
  const [bulkOpen,setBulkOpen]=useState(false);
  const [year,setYear]=useState(2025);

  useEffect(()=>{
    let live=true;
    adapter.load().then(s=>{ if(live){ setState(s); setLoading(false); }});
    return ()=>{ live=false };
  },[adapter]);

  const updateRow=async(r)=>{
    setState(s=>({ ...s, rows: s.rows.map(x=>x.id===r.id ? r : x) }));
    await adapter.upsert(r);
  };
  const addRow=async(c,cl)=>{
    const base={ client:cl, category:c, amounts:obj(0), notes:notesObj("") };
    const created=await adapter.create(base);
    setState(s=>({ ...s, rows:[...s.rows,created] }));
  };
  const addRepeated=async(c,cl,a,s,e)=>{
    const base=obj(0);
    for(let i=MONTHS.indexOf(s); i<=MONTHS.indexOf(e); i++){ base[MONTHS[i]]=a; }
    const created=await adapter.create({ client:cl, category:c, amounts:base, notes:notesObj("") });
    setState(s=>({ ...s, rows:[...s.rows,created] }));
  };

  const hosting=categoryRows(state.rows,"hosting");
  const subs=categoryRows(state.rows,"subscription");
  const single=categoryRows(state.rows,"single");
  const grand=totalsFor(state.rows);

  return (
    <div className="min-h-screen p-6 md:p-10 bg-gradient-to-b from-white to-slate-50">
      <div className="mx-auto max-w-[1400px] space-y-6">
        <div className="flex items-end gap-3">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold">featurn • Opdrachten-sheet ({year})</h1>
            <p className="text-sm text-slate-500">Financiële planning per maand & jaar</p>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <select className="border rounded px-2 py-1" value={year} onChange={(e)=>setYear(Number(e.target.value))}>
              <option value={2025}>2025</option><option value={2026}>2026</option>
            </select>
            <Button onClick={()=>setBulkOpen(true)}><Repeat className="h-4 w-4 mr-1"/>Herhaaldelijke invoer</Button>
            <Button variant="secondary" size="sm"><Upload className="h-4 w-4 mr-1"/>Import klanten</Button>
            <Badge variant="outline">Prototype</Badge>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center gap-2 text-slate-500">
            <Loader2 className="h-4 w-4 animate-spin"/> Laden…
          </div>
        ) : (
          <>
            <Section title="Hosting Maintenance" cat="hosting" rows={hosting} onRowChange={updateRow} onAddRow={addRow}/>
            <Section title="Abonnementen (socials)" cat="subscription" rows={subs} onRowChange={updateRow} onAddRow={addRow}/>
            <Section title="Single projecten" cat="single" rows={single} onRowChange={updateRow} onAddRow={addRow}/>
          </>
        )}

        <Card>
          <CardHeader><CardTitle>🏁 Totaaloverzicht ({year})</CardTitle></CardHeader>
          <CardContent>
            <div className="overflow-auto">
              <table className="min-w-full text-sm">
                <thead>
                  <tr className="border-b bg-slate-50">
                    <th className="text-left py-2 px-2">Totaal</th>
                    {MONTHS.map(m=>(<th key={m} className="text-right py-2 px-2 w-24">{m}</th>))}
                    <th className="text-right py-2 px-2 w-28">Per jaar</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b">
                    <td className="py-2 px-2">Som alle categorieën</td>
                    {MONTHS.map(m=>(<td key={m} className="py-2 px-2 text-right">{euro(grand.perMonth[m])}</td>))}
                    <td className="py-2 px-2 text-right font-semibold">{euro(grand.perYear)}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        <BulkAddDialog open={bulkOpen} onClose={()=>setBulkOpen(false)} onConfirm={addRepeated}/>
      </div>
    </div>
  );
}
