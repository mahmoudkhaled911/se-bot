import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../api";

export default function Dashboard() {
  const [projects, setProjects] = useState([]);
  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  const [loading, setLoading] = useState(false);
  const nav = useNavigate();

  useEffect(() => { api.get("/projects").then((r) => setProjects(r.data)); }, []);

  const create = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post("/projects", { title, description: desc });
      nav("/project/" + data.project._id);
    } catch (e) {
      alert(e.response?.data?.msg || "Error");
      setLoading(false);
    }
  };

  const logout = () => { localStorage.clear(); nav("/"); };

  return (
    <div className="page">
      <header>
        <h2>🤖 SE-Bot</h2>
        <span>أهلاً {localStorage.getItem("name")} <button className="ghost" onClick={logout}>خروج</button></span>
      </header>
      <form className="card wide" onSubmit={create}>
        <h3>مشروع جديد</h3>
        <input placeholder="اسم المشروع" value={title} onChange={(e) => setTitle(e.target.value)} required />
        <textarea rows="4" placeholder="اوصف السيستم اللي عايزه... مثلاً: عايز سيستم لمكتبة فيه كتب وأعضاء واستعارة" value={desc} onChange={(e) => setDesc(e.target.value)} required />
        <button disabled={loading}>{loading ? "⏳ SE-Bot بيحلل..." : "ابدأ"}</button>
      </form>
      <h3>مشاريعي</h3>
      <div className="grid">
        {projects.map((p) => (
          <Link key={p._id} to={"/project/" + p._id} className="card item">
            <b>{p.title}</b>
            <p className="muted">{p.description?.slice(0, 80)}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
