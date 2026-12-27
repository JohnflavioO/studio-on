import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Lock, Eye, EyeOff } from "lucide-react";
import { completeNewPassword, confirmPasswordReset, getAccessToken, requestPasswordReset, signIn } from "@/lib/auth";
import { useAdminTheme } from "@/hooks/useAdminTheme";

// login: e-mail e senha · first: primeiro acesso, cria a senha · forgot: pede o código · reset: código + senha nova
type Step = "login" | "first" | "forgot" | "reset";

const HINT: Record<Step, string | null> = {
  login: null,
  first: "Primeiro acesso: crie a sua senha.",
  forgot: "Enviaremos um código para o seu e-mail.",
  reset: "Digite o código que chegou no seu e-mail e a senha nova.",
};
const SUBMIT: Record<Step, string> = {
  login: "ENTRAR NO PAINEL",
  first: "SALVAR SENHA E ENTRAR",
  forgot: "ENVIAR CÓDIGO",
  reset: "TROCAR SENHA",
};

const AdminLogin = () => {
  useAdminTheme();
  const navigate = useNavigate();
  const [step, setStep] = useState<Step>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [code, setCode] = useState("");
  const [challenge, setChallenge] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    getAccessToken()
      .then((token) => token && navigate("/admin/propostas"))
      .catch(() => undefined); // sem conexão: fica no login
  }, [navigate]);

  const goTo = (next: Step) => {
    setPassword("");
    setNewPassword("");
    setCode("");
    setShowPassword(false);
    setStep(next);
  };

  const enter = () => {
    toast.success("Login realizado com sucesso!");
    navigate("/admin/propostas");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (step === "login") {
        const result = await signIn(email, password);
        if (result.status === "ok") return enter();
        setChallenge(result.challenge);
        goTo("first");
      } else if (step === "first") {
        const result = await completeNewPassword(email, newPassword, challenge);
        if (result.status === "ok") enter();
      } else if (step === "forgot") {
        await requestPasswordReset(email);
        toast.success("Se o e-mail tiver acesso, o código chega em instantes.");
        goTo("reset");
      } else {
        await confirmPasswordReset(email, code, newPassword);
        toast.success("Senha trocada! Entre com a senha nova.");
        goTo("login");
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Não foi possível concluir.");
    } finally {
      setLoading(false);
    }
  };

  const passwordField = (id: string, label: string, value: string, onChange: (v: string) => void, isNew: boolean) => (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <div className="relative">
        <Input
          id={id}
          type={showPassword ? "text" : "password"}
          placeholder="••••••••••"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          autoComplete={isNew ? "new-password" : "current-password"}
          minLength={isNew ? 10 : undefined}
          required
          className="pr-10"
        />
        <button
          type="button"
          onClick={() => setShowPassword(!showPassword)}
          aria-label={showPassword ? "Esconder senha" : "Mostrar senha"}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
        >
          {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>
      {isNew && <p className="text-xs text-muted-foreground">10 caracteres ou mais, com letra maiúscula, minúscula e número.</p>}
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background p-6 relative overflow-hidden">
      {/* Figma-like Background Elements */}
      <div className="fixed inset-0 w-full h-full -z-10 pointer-events-none bg-[#0a0a0b]">
        {/* Grid pattern */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:40px_40px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]" />
        
        {/* Decorative Blobs */}
        <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-primary/20 blur-[120px] rounded-full animate-pulse opacity-50" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[600px] h-[600px] bg-accent/15 blur-[150px] rounded-full opacity-30" />
        
        {/* Floating Figma-like cursors/elements for flair */}
        <div className="absolute top-[15%] right-[20%] w-32 h-32 border border-white/5 rounded-full rotate-12" />
        <div className="absolute bottom-[20%] left-[15%] w-24 h-24 border border-white/5 rounded-lg -rotate-12" />
      </div>

      <div className="absolute top-8 left-8">
        <Button 
          variant="ghost" 
          onClick={() => navigate("/")}
          className="hover:bg-primary/10 gap-2 text-muted-foreground hover:text-primary transition-all duration-300"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg>
          Voltar para o site
        </Button>
      </div>

      <div className="w-full max-w-md space-y-8 glass p-8 rounded-3xl glow-border animate-fade-in relative z-10">
        <div className="text-center space-y-3">
          <div className="mx-auto w-20 h-20 bg-gradient-to-br from-primary/20 to-accent/20 rounded-2xl flex items-center justify-center mb-6 shadow-xl rotate-3 hover:rotate-0 transition-transform duration-500">
            <div className="w-12 h-12 bg-background/50 backdrop-blur-sm rounded-xl flex items-center justify-center border border-white/10 shadow-inner">
              <Lock className="w-6 h-6 text-primary" />
            </div>
          </div>
          <h1 className="font-heading text-4xl font-extrabold tracking-[-0.03em] text-foreground">Studio On Pro</h1>
          <p className="text-muted-foreground text-sm uppercase tracking-[0.2em] font-medium">Gestão Inteligente de Propostas</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {HINT[step] && <p className="text-center text-sm text-muted-foreground">{HINT[step]}</p>}

          <div className="space-y-2">
            <Label htmlFor="email">E-mail</Label>
            <Input
              id="email"
              type="email"
              placeholder="seu@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="username"
              readOnly={step === "first" || step === "reset"}
              required
            />
          </div>

          {step === "login" && passwordField("password", "Senha", password, setPassword, false)}

          {step === "reset" && (
            <div className="space-y-2">
              <Label htmlFor="code">Código</Label>
              <Input
                id="code"
                inputMode="numeric"
                autoComplete="one-time-code"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                required
              />
            </div>
          )}

          {(step === "first" || step === "reset") &&
            passwordField("new-password", "Senha nova", newPassword, setNewPassword, true)}

          <Button type="submit" disabled={loading} className="w-full h-12 bg-gradient-primary font-bold">
            {loading ? "CARREGANDO..." : SUBMIT[step]}
          </Button>

          <button
            type="button"
            onClick={() => goTo(step === "login" ? "forgot" : "login")}
            className="block w-full text-center text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            {step === "login" ? "Esqueci a senha" : "Voltar para o login"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default AdminLogin;
