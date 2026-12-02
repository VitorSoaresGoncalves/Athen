import { useState, type FormEvent } from "react";
import { useNavigate, Link } from "react-router-dom";
import { supabase, supabaseConfigured } from "../lib/supabase";
import AuthLayout from "../components/auth/AuthLayout";
import GoogleAuth from "../components/auth/GoogleAuth";

export function LoginPage() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const handleLogin = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!supabaseConfigured) {
      setMessage("Supabase não configurado.");
      return;
    }

    setLoading(true);
    setMessage("Entrando...");

    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (error) {
      setMessage(`Falha no login: ${error.message}`);
      setLoading(false);
      return;
    }

    setLoading(false);
    navigate("/dashboard");
  };

  return (
    <AuthLayout title="Entrar" description="Bem-vindo de volta. Continue sua jornada.">
      <form onSubmit={(event) => void handleLogin(event)}>
        <div className="auth-field">
          <label htmlFor="email">
            E-mail
          </label>
          <input
            type="email"
            id="email"
            autoComplete="email"
            placeholder="Digite seu e-mail"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
            className="auth-input"
          />
        </div>

        <div className="auth-field">
          <label htmlFor="senha">
            Senha
          </label>
          <div className="auth-password">
            <input
              type={showPassword ? "text" : "password"}
              id="senha"
              autoComplete="current-password"
              placeholder="Digite sua senha"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
              className="auth-input"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-controls="senha"
              aria-pressed={showPassword}
              className="auth-password__toggle"
            >
              {showPassword ? "Ocultar" : "Mostrar"}
            </button>
          </div>
        </div>

        {message && (
          <p className="auth-message" role="status">{message}</p>
        )}

        <button
          type="submit"
          disabled={loading || googleLoading}
          className="auth-primary"
        >
          {loading ? "Entrando..." : "Entrar"}
        </button>
      </form>

      <div className="auth-divider" role="separator">
        <span />
        ou
        <span />
      </div>

      <GoogleAuth mode="login" disabled={loading || googleLoading} onBusyChange={setGoogleLoading} />

      <p className="auth-switch">
        Não tem conta?{" "}
        <Link to="/register-page">
          Cadastrar
        </Link>
      </p>
    </AuthLayout>
  );
}
