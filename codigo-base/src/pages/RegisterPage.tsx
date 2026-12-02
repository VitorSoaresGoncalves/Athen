import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { supabase, supabaseConfigured } from "../lib/supabase";
import AuthLayout from "../components/auth/AuthLayout";
import GoogleAuth from "../components/auth/GoogleAuth";

export function RegisterPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [cargo, setCargo] = useState<"student" | "educator" | "">("");
  const [nomeUsuario, setNomeUsuario] = useState("");

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [registered, setRegistered] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleRegister = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!supabaseConfigured) {
      setMessage("Supabase não configurado.");
      return;
    }

    setLoading(true);
    setMessage("Criando usuário...");

    const { error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: {
          role: cargo,
          username: nomeUsuario.trim(),
        },
      },
    });

    if (error) {
      setMessage(`Falha no cadastro: ${error.message}`);
      setLoading(false);
      return;
    }

    setMessage("Cadastro realizado com sucesso!");
    setRegistered(true);
    setLoading(false);
  };

  if (registered) {
    return (
      <AuthLayout title="Cadastro">
        <p className="auth-message" role="status">{message}</p>
        <Link
          to="/login-page"
          className="auth-primary"
        >
          Ir para o login
        </Link>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout title="Criar conta" description="Comece sua jornada de estudos.">
      <form onSubmit={(event) => void handleRegister(event)}>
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
              autoComplete="new-password"
              placeholder="Digite sua senha"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
              minLength={6}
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

        <div className="auth-field">
          <label htmlFor="cargo">
            Cargo
          </label>
          <select
            id="cargo"
            value={cargo}
            onChange={(event) =>
              setCargo(event.target.value as "student" | "educator" | "")
            }
            required
            className="auth-input"
          >
            <option value="" disabled>
              Selecione seu cargo
            </option>
            <option value="student">Estudante</option>
            <option value="educator">Educador</option>
          </select>
        </div>

        <div className="auth-field">
          <label htmlFor="nomeUsuario">
            Nome de usuário
          </label>
          <input
            type="text"
            id="nomeUsuario"
            autoComplete="username"
            placeholder="Digite seu nome de usuário"
            value={nomeUsuario}
            onChange={(event) => setNomeUsuario(event.target.value)}
            required
            className="auth-input"
          />
        </div>

        {message && <p className="auth-message" role="status">{message}</p>}

        <button
          type="submit"
          disabled={loading || googleLoading}
          className="auth-primary"
        >
          {loading ? "Criando..." : "Cadastrar"}
        </button>
      </form>

      <div className="auth-divider" role="separator">
        <span />
        ou
        <span />
      </div>

      <GoogleAuth mode="register" disabled={loading || googleLoading} onBusyChange={setGoogleLoading} />

      <p className="auth-switch">
        Já tem conta?{" "}
        <Link to="/login-page">
          Entrar
        </Link>
      </p>
    </AuthLayout>
  );
}
