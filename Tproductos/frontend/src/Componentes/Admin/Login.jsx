import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Login.css";



const Login = () => {
  const [usuario, setUsuario] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setCargando(true);

    try {
      const res = await fetch("http://localhost:8080/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ usuario, password }),
      });

      if (!res.ok) {
        throw new Error("Credenciales inválidas.");
      }

      const rawText = await res.text();
      let token = "";

      try {
        const data = JSON.parse(rawText);
        token = data.token ?? data.jwt ?? data.accessToken ?? "";
      } catch {
        token = rawText.replace(/^"|"$/g, "").trim();
      }

      if (!token) {
        throw new Error("No se recibió el token en la respuesta.");
      }

      localStorage.setItem("token", token);
      navigate("/Admin");
    } catch (err) {
      setError(err.message || "Error al iniciar sesión.");
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <form className="login-form" onSubmit={handleSubmit}>
          <h2 className="login-title">Iniciar sesión</h2>
          <p className="login-subtitle">Panel de administración</p>

          {error && <p className="login-error">{error}</p>}

          <div className="login-field">
            <label htmlFor="usuario">Usuario</label>
            <input
              id="usuario"
              type="text"
              placeholder="Ingrese su usuario"
              value={usuario}
              onChange={(e) => setUsuario(e.target.value)}
              required
            />
          </div>

          <div className="login-field">
            <label htmlFor="password">Contraseña</label>
            <input
              id="password"
              type="password"
              placeholder="Ingrese su contraseña"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="login-btn" disabled={cargando}>
            {cargando ? "Entrando..." : "Ingresar"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Login;