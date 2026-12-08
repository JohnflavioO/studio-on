import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Lock, UserPlus, Eye, EyeOff } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAdminTheme } from "@/hooks/useAdminTheme";

const AdminLogin = () => {
  useAdminTheme();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [loading, setLoading] = useState(false);
  const [isPendingApproval, setIsPendingApproval] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const checkSession = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (session) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', session.user.id)
          .maybeSingle();

        if (profile && 'is_approved' in profile && profile.is_approved === false) {
          setIsPendingApproval(true);
          return;
        }
        
        navigate("/admin/propostas");
      }
    };
    checkSession();
  }, [navigate]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const { data: { session }, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) throw error;

      if (session) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', session.user.id)
          .maybeSingle();

        // Se o perfil existir e tiver a coluna is_approved, verificamos a aprovação
        // Caso contrário, permitimos o acesso para evitar erros de banco de dados
        if (profile && 'is_approved' in profile && profile.is_approved === false) {
          await supabase.auth.signOut();
          toast.error("Sua conta está aguardando aprovação administrativa.");
          setLoading(false);
          return;
        }

        toast.success("Login realizado com sucesso!");
        navigate("/admin/propostas");
      }
    } catch (error: any) {
      if (error.message === 'Failed to fetch') {
        toast.error("Erro de conexão: Não foi possível alcançar o servidor. Verifique sua conexão ou a configuração do Supabase.");
      } else {
        toast.error(error.message || "Erro ao realizar login");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName,
            company_name: companyName,
          }
        }
      });

      if (error) throw error;

      toast.success("Cadastro realizado! Aguarde a aprovação do administrador para acessar o sistema.");
    } catch (error: any) {
      toast.error(error.message || "Erro ao realizar cadastro");
    } finally {
      setLoading(false);
    }
  };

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

        <Tabs defaultValue="login" className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-8">
            <TabsTrigger value="login">Entrar</TabsTrigger>
            <TabsTrigger value="signup">Cadastrar</TabsTrigger>
          </TabsList>

          {isPendingApproval ? (
            <div className="bg-amber-500/10 border border-amber-500/20 p-4 rounded-xl text-amber-500 text-sm text-center animate-pulse">
              Sua conta está aguardando aprovação administrativa. Você receberá acesso em breve.
              <Button 
                variant="ghost" 
                className="w-full mt-4 text-xs h-8 hover:bg-amber-500/10" 
                onClick={async () => {
                  await supabase.auth.signOut();
                  setIsPendingApproval(false);
                }}
              >
                Sair da conta
              </Button>
            </div>
          ) : (
            <>
              <TabsContent value="login">
                <form onSubmit={handleLogin} className="space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="email">E-mail</Label>
                    <Input 
                      id="email" 
                      type="email" 
                      placeholder="seu@email.com" 
                      value={email} 
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="password">Senha</Label>
                    <div className="relative">
                      <Input 
                        id="password" 
                        type={showPassword ? "text" : "password"} 
                        placeholder="••••••••" 
                        value={password} 
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        className="pr-10"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                      >
                        {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                      </button>
                    </div>
                  </div>
                  <Button type="submit" disabled={loading} className="w-full h-12 bg-gradient-primary font-bold">
                    {loading ? "CARREGANDO..." : "ENTRAR NO PAINEL"}
                  </Button>
                </form>
              </TabsContent>

              <TabsContent value="signup">
                <form onSubmit={handleSignUp} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Nome Completo</Label>
                    <Input 
                      id="name" 
                      placeholder="Seu nome" 
                      value={fullName} 
                      onChange={(e) => setFullName(e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="company">Nome da Sua Empresa</Label>
                    <Input 
                      id="company" 
                      placeholder="Nome da sua agência/negócio" 
                      value={companyName} 
                      onChange={(e) => setCompanyName(e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email-signup">E-mail</Label>
                    <Input 
                      id="email-signup" 
                      type="email" 
                      placeholder="seu@email.com" 
                      value={email} 
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="password-signup">Senha</Label>
                    <div className="relative">
                      <Input 
                        id="password-signup" 
                        type={showPassword ? "text" : "password"} 
                        placeholder="••••••••" 
                        value={password} 
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        className="pr-10"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                      >
                        {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                      </button>
                    </div>
                  </div>
                  <Button type="submit" disabled={loading} className="w-full h-12 bg-secondary font-bold gap-2">
                    <UserPlus className="w-5 h-5" />
                    {loading ? "CRIANDO CONTA..." : "CRIAR MINHA CONTA"}
                  </Button>
                </form>
              </TabsContent>
            </>
          )}
        </Tabs>
      </div>
    </div>
  );
};

export default AdminLogin;
