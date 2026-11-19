"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Calendar, ChevronRight, Package, Users } from "lucide-react";

import { MobileShell } from "@/app/components/mobile/MobileParts";
import api from "@/app/api/api";

type Totais = { eventos: number | null; visitantes: number | null; entregues: number | null; andamento: number | null; recusados: number | null; pedidos: number | null };
const numero = (v: number | null) => (v === null ? "—" : v.toLocaleString("pt-BR"));

async function contar(url: string): Promise<number | null> {
  try {
    const { data } = await api.get(url);
    const n = Number(data);
    return Number.isFinite(n) ? n : null;
  } catch {
    return null;
  }
}

function Mais({ href }: { href: string }) {
  return <Link href={href}>Ver detalhes<ChevronRight className="i s18" aria-hidden="true" /></Link>;
}

export default function InicioMobile() {
  const [saudacao, setSaudacao] = useState("");
  const [t, setT] = useState<Totais>({ eventos: null, visitantes: null, entregues: null, andamento: null, recusados: null, pedidos: null });

  useEffect(() => {
    const nome = (sessionStorage.getItem("nome") || "").trim().split(/\s+/)[0];
    setSaudacao(`A Paz ${sessionStorage.getItem("cargo") || ""} ${nome}!`.replace(/\s+/g, " "));
    const igreja = sessionStorage.getItem("id_igreja");
    if (!igreja) return;
    Promise.all([
      contar(`/evento/count/${igreja}`),
      contar(`/visitante/count/${igreja}`),
      contar(`/pedido/count/entregue/${igreja}`),
      contar(`/pedido/count/em-andamento/${igreja}`),
      contar(`/pedido/count/recusados/${igreja}`),
      contar(`/pedido/count/total/${igreja}`),
    ]).then(([eventos, visitantes, entregues, andamento, recusados, pedidos]) => setT({ eventos, visitantes, entregues, andamento, recusados, pedidos }));
  }, []);

  return (
    <MobileShell aba="inicio">
      <section style={{ borderRadius: 12, background: "#5271FF", padding: 20, color: "#fff" }}>
        <h1 className="t1" style={{ fontSize: 24 }}>{saudacao}</h1>
        <p style={{ marginTop: 8, fontSize: 16, lineHeight: 1.35 }}>Veja as principais informações sobre a sua igreja:</p>
      </section>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 16 }}>
        <div className="card mc">
          <h4><Calendar className="i" style={{ color: "#5271FF" }} aria-hidden="true" />Eventos</h4>
          <p className="l">Eventos Totais</p><p className="v">{numero(t.eventos)}</p>
          <Mais href="/pages/eventosMobile" />
        </div>
        <div className="card mc">
          <h4><Users className="i" style={{ color: "#5271FF" }} aria-hidden="true" />Visitantes</h4>
          <p className="l">Visitantes Totais</p><p className="v">{numero(t.visitantes)}</p>
          <Mais href="/pages/visitantesMobile" />
        </div>
      </div>

      <div className="card mc">
        <h4><Package className="i" style={{ color: "#5271FF" }} aria-hidden="true" />Pedidos</h4>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "4px 12px" }}>
          <div><p className="l">Entregues</p><p className="v">{numero(t.entregues)}</p></div>
          <div><p className="l">Em Andamento</p><p className="v">{numero(t.andamento)}</p></div>
          <div><p className="l">Recusados</p><p className="v">{numero(t.recusados)}</p></div>
          <div><p className="l">Pedidos Totais</p><p className="v">{numero(t.pedidos)}</p></div>
        </div>
        <Mais href="/pages/pedidosMobile" />
      </div>

      <div className="card" style={{ background: "#5271FF", borderColor: "#5271FF", color: "#fff" }}>
        <h4 className="t1" style={{ fontSize: 20 }}>Acompanhe o Projeto</h4>
        <p style={{ marginTop: 6, fontSize: 14, lineHeight: 1.4 }}>Siga-nos nas redes sociais e saiba mais sobre os próximos passos do Obreiro Digital!</p>
        <a href="https://www.instagram.com/obreirodigital/" target="_blank" rel="noopener noreferrer"
          style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", marginTop: 14, minHeight: 44, padding: "0 20px", borderRadius: 12, background: "#fff", color: "#5271FF", fontSize: 15 }}>
          Acesse Já
        </a>
      </div>
    </MobileShell>
  );
}
