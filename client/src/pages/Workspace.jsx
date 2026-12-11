import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import api from "../api";
import Mermaid from "../components/Mermaid";

const TABS = ["SRS", "Use Case", "Class", "Sequence", "ERD"];
const KEY = { "Use Case": "useCase", Class: "class", Sequence: "sequence", ERD: "erd" };

export default function Workspace() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [vIdx, setVIdx] = useState(0);
  const [tab, setTab] = useState("SRS");
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);

  const load = () =>
    api.get("/projects/" + id).then((r) => { setData(r.data); setVIdx(r.data.versions.length - 1); });
  useEffect(() => { load(); }, [id]);

  const send = async (e) => {
    e.preventDefault();
    if (!msg.trim()) return;
    setLoading(true);
    try { await api.post("/projects/" + id + "/chat", { message: msg }); setMsg(""); await load(); }
    catch (e) { alert(e.response?.data?.msg || "Error"); }
    setLoading(false);
  };

  const download = async () => {
    let r;
    try { r = await api.get("/projects/" + id + "/download?v=" + vIdx, { responseType: "blob" }); }
    catch (e) { alert("Download error: " + (e.response ? await e.response.data.text() : e.message)); return; }
    const a = document.createElement("a");
    a.href = URL.createObjectURL(r.data);
    a.download = data.project.title + ".zip";
    a.click();
  };

  if (!data) return <div className="center">⏳</div>;
  const v = data.versions[vIdx];

  return (
    <div className="ws">
      <aside className="chat">
        <Link to="/dashboard" className="link">← مشاريعي</Link>
        <h3>{data.project.title}</h3>
        <div className="msgs">
          {data.messages.map((m) => (
            <div key={m._id} className={"msg " + m.role} dir="auto">{m.content}</div>
          ))}
          {loading && <div className="msg bot">⏳ بعدّل...</div>}
        </div>
        <form onSubmit={send} className="row">
          <input placeholder="مثلاً: ضيف دفع أونلاين" value={msg} onChange={(e) => setMsg(e.target.value)} />
          <button disabled={loading}>إرسال</button>
        </form>
      </aside>
      <main className="panel">
        <div className="row between">
          <div className="tabs">
            {TABS.map((t) => (
              <button key={t} className={tab === t ? "on" : "ghost"} onClick={() => setTab(t)}>{t}</button>
            ))}
          </div>
          <button onClick={download}>⬇ تحميل الكود</button>
          <select value={vIdx} onChange={(e) => setVIdx(+e.target.value)}>
            {data.versions.map((x, i) => <option key={x._id} value={i}>Version {x.number}</option>)}
          </select>
        </div>
        {tab === "SRS" ? (
          <div className="srs" dir="ltr">
            <h3>Introduction</h3><p>{v.srs?.introduction}</p>
            <h3>Actors</h3><ul>{v.srs?.actors?.map((a, i) => <li key={i}>{a}</li>)}</ul>
            <h3>Functional Requirements</h3><ul>{v.srs?.functional?.map((a, i) => <li key={i}>{a}</li>)}</ul>
            <h3>Non-Functional Requirements</h3><ul>{v.srs?.nonFunctional?.map((a, i) => <li key={i}>{a}</li>)}</ul>
          </div>
        ) : (
          <Mermaid key={tab + vIdx} code={v.diagrams?.[KEY[tab]]} />
        )}
      </main>
    </div>
  );
}
