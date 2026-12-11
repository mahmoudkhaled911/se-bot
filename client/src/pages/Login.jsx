import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";

export default function Login() {
  const [isReg, setIsReg] = useState(false);
  const [f, setF] = useState({ name: "", email: "", password: "" });
  const [err, setErr] = useState("");
  const nav = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    setErr("");
    try {
      const { data } = await api.post("/auth/" + (isReg ? "register" : "login"), f);
      localStorage.setItem("token", data.token);
      localStorage.setItem("name", data.user.name);
      nav("/dashboard");
    } catch (e) {
      setErr(e.response?.data?.msg || "Error");
    }
  };

  return (
    <div className="center">
      <form className="card" onSubmit={submit}>
        <h1>🤖 SE-Bot</h1>
        <p className="muted">مهندس برمجيات ذكي</p>
        {isReg && <input placeholder="الاسم" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />}
        <input placeholder="الإيميل" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />
        <input type="password" placeholder="الباسورد" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} />
        {err && <p className="err">{err}</p>}
        <button>{isReg ? "إنشاء حساب" : "دخول"}</button>
        <p className="link" onClick={() => setIsReg(!isReg)}>
          {isReg ? "عندك حساب؟ ادخل" : "معندكش حساب؟ سجّل"}
        </p>
      </form>
    </div>
  );
}
