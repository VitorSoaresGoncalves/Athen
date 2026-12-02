import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { supabase, supabaseConfigured } from "../lib/supabase";
import AuthLayout from "../components/auth/AuthLayout";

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

  // Cadastro/entrada com Google: o Supabase cria a conta no primeiro acesso e volta
  // ao /dashboard com a sessão ativa. O Google não leva cargo nem nome de usuário,
  // então a conta nasce como estudante, com o nome de usuário derivado do e-mail.
  const handleGoogleSignUp = async () => {
    if (!supabaseConfigured) {
      setMessage("Supabase não configurado.");
      return;
    }

    setGoogleLoading(true);
    setMessage("Redirecionando para o Google...");

    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/dashboard` },
    });

    // Em caso de sucesso o navegador sai da página; só chegamos aqui se houve erro.
    if (error) {
      setMessage(`Falha ao cadastrar com Google: ${error.message}`);
      setGoogleLoading(false);
    }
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

      <button
        type="button"
        onClick={() => void handleGoogleSignUp()}
        disabled={loading || googleLoading}
        className="auth-google"
      >
        <img src="/google.svg" alt="" width={18} height={18} className="size-[18px] shrink-0" aria-hidden="true" />
        Cadastrar com Google
      </button>
      <p className="auth-note">Contas criadas com o Google entram como Estudante.</p>

      <p className="auth-switch">
        Já tem conta?{" "}
        <Link to="/login-page">
          Entrar
        </Link>
      </p>
    </AuthLayout>
  );
}
