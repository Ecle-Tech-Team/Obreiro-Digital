"use client";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { Calendar, Church, Plus, Trash2, UserRound, Users } from "lucide-react";

import { MobileShell, MobileTitle } from "@/app/components/mobile/MobileParts";
import { apiMessage } from "@/app/components/ui/PageParts";
import { ConfirmDialog, EditRow, Modal } from "@/app/components/ui/Modal";
import { CamposConsentimento, hojeIso, type Forma } from "@/app/components/lgpd/consentimento";
import { brDate } from "@/app/utils/date";
import api from "@/app/api/api";

interface Visitante {
  id_visitante: number;
  nome: string;
  cristao?: "Sim" | "Não" | null;
  data_visita: string;
  congregacao?: string | null;
}
type Membro = { id_membro: number; nome: string };
type Igreja = { id_igreja: number; nome: string };

const Vazio = () => <span aria-hidden="true" />;
const hoje = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
const vazio = { nome: "", cristao: "", convidado: "", data: "", congregacao: "", ministerio: "", igreja: "", forma: "" as Forma | "", em: "" };

export default function VisitantesMobile() {
  const [visitantes, setVisitantes] = useState<Visitante[]>([]);
  const [carregado, setCarregado] = useState(false);
  const [membros, setMembros] = useState<Membro[]>([]);
  const [igrejas, setIgrejas] = useState<Igreja[]>([]);
  const [novo, setNovo] = useState(false);
  const [d, setD] = useState(vazio);
  const [enviando, setEnviando] = useState(false);
  const [paraExcluir, setParaExcluir] = useState<Visitante | null>(null);

  const carregar = useCallback(async () => {
    try {
      const { data } = await api.get(`/visitante/${sessionStorage.getItem("id_igreja")}`);
      setVisitantes(Array.isArray(data) ? data : []);
    } catch {
      setVisitantes([]); // a API responde 404 quando ainda não há visitantes
    } finally {
      setCarregado(true);
    }
  }, []);

  useEffect(() => {
    void carregar();
    api.get("/visitante/membros").then(({ data }) => setMembros(Array.isArray(data) ? data : [])).catch(() => {});
    api.get("/visitante/igreja").then(({ data }) => setIgrejas(Array.isArray(data) ? data : [])).catch(() => {});
  }, [carregar]);

  // Visitas mais recentes primeiro.
  const lista = useMemo(() => [...visitantes].sort((a, b) => String(b.data_visita).localeCompare(String(a.data_visita)) || b.id_visitante - a.id_visitante), [visitantes]);

  const set = (k: keyof typeof vazio) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setD((x) => ({ ...x, [k]: e.target.value }));
  const abrirNovo = () => { setD({ ...vazio, data: hoje(), em: hojeIso(), igreja: sessionStorage.getItem("id_igreja") || "" }); setNovo(true); };

  const cadastrar = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!d.nome.trim()) return void toast.warn("Informe o nome do visitante.", { position: "top-center" });
    if (!d.cristao) return void toast.warn("Informe se o visitante é cristão.", { position: "top-center" });
    if (!d.data) return void toast.warn("Informe a data da visita.", { position: "top-center" });
    if (!d.forma || !d.em) return void toast.warn("Registre como o visitante consentiu com o uso dos dados.", { position: "top-center" });
    setEnviando(true);
    try {
      await api.post("/visitante", {
        nome: d.nome.trim(),
        cristao: d.cristao,
        data_visita: d.data,
        congregacao: d.congregacao.trim() || null,
        ministerio: d.ministerio.trim() || null,
        convidado_por: d.convidado ? Number(d.convidado) : null,
        id_igreja: Number(d.igreja || sessionStorage.getItem("id_igreja")),
        consentimento_em: d.em,
        consentimento_forma: d.forma,
      });
      setNovo(false);
      toast.success("Visitante cadastrado com sucesso!", { position: "top-center", autoClose: 1500 });
      await carregar();
    } catch (error) {
      toast.error(apiMessage(error, "Não foi possível cadastrar o visitante."), { position: "top-center", autoClose: 4000 });
    } finally {
      setEnviando(false);
    }
  };

  const excluir = async () => {
    if (!paraExcluir) return;
    try {
      await api.delete(`/visitante/${paraExcluir.id_visitante}`);
      toast.success("Visitante removido.", { position: "top-center", autoClose: 1500 });
      await carregar();
    } catch (error) {
      toast.error(apiMessage(error, "Não foi possível remover o visitante."), { position: "top-center", autoClose: 4000 });
    } finally {
      setParaExcluir(null);
    }
  };

  return (
    <MobileShell aba="visitantes" after={<ToastContainer />}>
      <MobileTitle titulo="Visitantes" />
      <button type="button" className="btn-add" onClick={abrirNovo}><Plus className="i s20" aria-hidden="true" />Novo Visitante</button>

      {carregado && lista.length === 0 ? (
        <p className="card empty">Nenhum visitante registrado ainda.</p>
      ) : (
        <div className="card" style={{ padding: 0, overflow: "hidden" }}>
          {lista.map((v) => (
            <div key={v.id_visitante} style={{ display: "flex", alignItems: "center", gap: 12, padding: "14px 16px", borderBottom: "1px solid #f1f5f9" }}>
              <span style={{ display: "grid", placeItems: "center", width: 40, height: 40, flexShrink: 0, borderRadius: 12, background: "#EAF2EE", color: "#2D6A4F" }}><UserRound className="i" aria-hidden="true" /></span>
              <div style={{ minWidth: 0, flex: 1 }}>
                <h4 className="t1" style={{ fontSize: 17, color: "#000", lineHeight: 1.2, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{v.nome}</h4>
                <p style={{ fontSize: 14, color: "#000", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{v.congregacao || (v.cristao === "Sim" ? "Cristão" : "Não frequenta igreja")}</p>
              </div>
              <span style={{ fontSize: 15, color: "#000" }}>{brDate(v.data_visita).slice(0, 5)}</span>
              <button type="button" className="btn-icon" aria-label={`Excluir ${v.nome}`} onClick={() => setParaExcluir(v)}><Trash2 className="i s18" aria-hidden="true" /></button>
            </div>
          ))}
        </div>
      )}

      <Modal open={novo} onClose={() => setNovo(false)} sheet as="form" onSubmit={cadastrar} title="Novo visitante" subtitle="Registre quem visitou a igreja hoje.">
        <div className="mx-b">
          <label className="sr" htmlFor="v-nome">Nome do visitante</label>
          <input id="v-nome" className="ed-tit" maxLength={150} placeholder="Nome do visitante" value={d.nome} onChange={set("nome")} />
          <div className="ed-f"><span className="ed-l" id="v-cr-l">É cristão?</span>
            <div className="chips" role="radiogroup" aria-labelledby="v-cr-l">
              {["Sim", "Não"].map((op) => <label key={op}><input type="radio" name="v-cr" value={op} checked={d.cristao === op} onChange={set("cristao")} />{op}</label>)}
            </div>
          </div>
          <div className="vw">
            <EditRow icon={Users} label="Convidado por" htmlFor="v-conv">
              <select id="v-conv" className="ed-in" value={d.convidado} onChange={set("convidado")}>
                <option value="">Sem membro</option>
                {membros.map((m) => <option key={m.id_membro} value={m.id_membro}>{m.nome}</option>)}
              </select>
            </EditRow>
            <EditRow icon={Calendar} label="Visita" htmlFor="v-data"><input id="v-data" className="ed-in" type="date" max={hoje()} value={d.data} onChange={set("data")} /></EditRow>
            <EditRow icon={Church} label="Congregação" htmlFor="v-cong"><input id="v-cong" className="ed-in" maxLength={200} placeholder="Se frequenta outra igreja" value={d.congregacao} onChange={set("congregacao")} /></EditRow>
            <EditRow icon={Vazio} label="Ministério" htmlFor="v-min"><input id="v-min" className="ed-in" maxLength={150} placeholder="Opcional" value={d.ministerio} onChange={set("ministerio")} /></EditRow>
            <EditRow icon={Vazio} label="Realizadora" htmlFor="v-igr">
              <select id="v-igr" className="ed-in" value={d.igreja} onChange={set("igreja")}>
                {igrejas.length === 0 && <option value={d.igreja}>Minha igreja</option>}
                {igrejas.map((i) => <option key={i.id_igreja} value={i.id_igreja}>{i.nome}</option>)}
              </select>
            </EditRow>
            <CamposConsentimento id="v-cons" forma={d.forma} em={d.em} onForma={(v) => setD((x) => ({ ...x, forma: v }))} onEm={(v) => setD((x) => ({ ...x, em: v }))} />
          </div>
        </div>
        <div className="mx-f">
          <button type="button" className="btn ghost" onClick={() => setNovo(false)}>Cancelar</button>
          <button type="submit" className="btn pri" disabled={!d.nome.trim() || enviando}>Cadastrar</button>
        </div>
      </Modal>
      <ConfirmDialog open={!!paraExcluir} onCancel={() => setParaExcluir(null)} onConfirm={excluir} title="Excluir visitante?"
        message={<>“{paraExcluir?.nome}” será apagado do sistema. Essa ação não pode ser desfeita.</>} />
    </MobileShell>
  );
}
