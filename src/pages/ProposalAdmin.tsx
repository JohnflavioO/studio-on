import { useState, useEffect, useRef, lazy, Suspense } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { saveProposal, Proposal, ProposalItem, getProposals } from "@/lib/proposals";
import { 
  Plus, 
  Trash2, 
  Send, 
  ExternalLink, 
  Copy, 
  Check, 
  Edit2, 
  LogOut, 
  LayoutDashboard, 
  Search, 
  Image as ImageIcon, 
  X, 
  Loader2, 
  FileCheck, 
  Code,
  Users,
  FileText,
  CheckCircle,
  TrendingUp,
  Settings,
  ShieldCheck,
  Eye
} from "lucide-react";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";

const SiteSettings = lazy(() => import("@/components/admin/SiteSettings"));


const ProposalAdmin = () => {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [companyId, setCompanyId] = useState<string | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [pendingUsers, setPendingUsers] = useState<any[]>([]);
  const [showUserManagement, setShowUserManagement] = useState(false);
  const [showSiteSettings, setShowSiteSettings] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [clientName, setClientName] = useState("");
  const [clientCompanyName, setClientCompanyName] = useState("");
  const [serviceType, setServiceType] = useState("Showroom Digital");
  const [description, setDescription] = useState("");
  const [shortSummary, setShortSummary] = useState("");
  const [projectObjective, setProjectObjective] = useState("");
  const [detailedDescription, setDetailedDescription] = useState("");
  const [additionalNotes, setAdditionalNotes] = useState("");
  const [projectImages, setProjectImages] = useState<string[]>([]);
  const [setupFee, setSetupFee] = useState("");
  const [monthlyFee, setMonthlyFee] = useState("");
  const [observations, setObservations] = useState("");
  const [stripeLink, setStripeLink] = useState("");
  const [whatsappLink, setWhatsappLink] = useState("https://wa.me/55...");
  const [searchTerm, setSearchTerm] = useState("");
  const [items, setItems] = useState<ProposalItem[]>([
    { id: "1", text: "Design Premium e Exclusivo", included: true },
    { id: "2", text: "Desenvolvimento Low-code de alta performance", included: true },
    { id: "3", text: "Integração com CRM", included: true },
    { id: "4", text: "Otimização SEO (Google)", included: true },
    { id: "5", text: "Suporte prioritário 24/7", included: false },
  ]);

  const [proposals, setProposals] = useState<Proposal[]>([]);

  useEffect(() => {
    const init = async () => {
      try {
        const { data: { user }, error: userError } = await supabase.auth.getUser();
        
        if (userError || !user) {
          console.error("Auth error:", userError);
          navigate("/admin/login");
          return;
        }

        // Parallelize profile and proposals fetching
        const [profileResponse, proposalsResponse] = await Promise.all([
          supabase.from('profiles').select('*').eq('id', user.id).maybeSingle(),
          getProposals()
        ]);

        let profile = profileResponse.data;
        const profileError = profileResponse.error;

        if (profileError) {
          console.error("Profile error:", profileError);
          toast.error("Erro ao carregar perfil.");
          setLoading(false);
          return;
        }

        // Fallback for profile creation if it doesn't exist
        if (!profile) {
          console.log("Perfil não encontrado, tentando criar fallback...");
          const { data: newCompany } = await supabase
            .from('companies')
            .insert({ 
              name: user.user_metadata?.company_name || "Minha Empresa",
              slug: `company-${user.id.substring(0, 8)}`
            })
            .select()
            .single();

          const { data: newProfile, error: createProfileError } = await supabase
            .from('profiles')
            .insert({
              id: user.id,
              company_id: newCompany?.id,
              full_name: user.user_metadata?.full_name || user.email?.split('@')[0],
            })
            .select()
            .single();

          if (createProfileError) {
            console.error("Error creating profile fallback:", createProfileError);
            toast.error("Não foi possível criar seu perfil.");
            setLoading(false);
            return;
          }
          profile = newProfile;
        }

        if (profile) {
          setIsAdmin('is_admin' in profile ? !!profile.is_admin : true);

          if (('is_admin' in profile ? !!profile.is_admin : true)) {
            // Load pending users separately to not block main UI
            supabase
              .from('profiles')
              .select('*')
              .then(({ data: users }) => {
                const pending = users?.filter(u => 'is_approved' in u ? u.is_approved === false : false) || [];
                setPendingUsers(pending);
              });
          }

          if ('is_approved' in profile && profile.is_approved === false) {
            await supabase.auth.signOut();
            toast.error("Sua conta ainda não foi aprovada.");
            navigate("/admin/login");
            return;
          }

          if (profile.company_id) {
            setCompanyId(profile.company_id);
            setProposals(proposalsResponse as unknown as Proposal[]);
          } else {
            toast.error("Você não tem uma empresa vinculada!");
          }
        }
      } catch (err) {
        console.error("Unexpected error in init:", err);
        toast.error("Ocorreu um erro inesperado.");
      } finally {
        setLoading(false);
      }
    };

    init();
  }, [navigate]);

  const toggleItem = (id: string) => {
    setItems(items.map(item => item.id === id ? { ...item, included: !item.included } : item));
  };

  const addItem = () => {
    const text = prompt("Nome do item:");
    if (text) {
      setItems([...items, { id: Date.now().toString(), text, included: true }]);
    }
  };

  const removeItem = (id: string) => {
    setItems(items.filter(item => item.id !== id));
  };

  const handleReset = () => {
    setEditingId(null);
    setClientName("");
    setClientCompanyName("");
    setServiceType("Showroom Digital");
    setDescription("");
    setShortSummary("");
    setProjectObjective("");
    setDetailedDescription("");
    setAdditionalNotes("");
    setProjectImages([]);
    setSetupFee("");
    setMonthlyFee("");
    setObservations("");
    setStripeLink("");
    setWhatsappLink("https://wa.me/5585999132494");
    setItems([
      { id: "1", text: "Design Premium e Exclusivo", included: true },
      { id: "2", text: "Desenvolvimento Low-code de alta performance", included: true },
      { id: "3", text: "Integração com CRM", included: true },
      { id: "4", text: "Otimização SEO (Google)", included: true },
      { id: "5", text: "Suporte prioritário 24/7", included: false },
    ]);
  };

  const applyPreset = (type: 'showroom' | 'midia') => {
    if (type === 'showroom') {
      setServiceType("Showroom Digital");
      setShortSummary("Transformamos sua vitrine física em uma experiência digital de alto impacto, capturando leads e automatizando suas vendas.");
      setProjectObjective("Criar uma plataforma de vendas online de alta performance, com design exclusivo e foco em conversão.");
      setSetupFee("997");
      setMonthlyFee("297");
      setItems([
        { id: "1", text: "Design Premium e Exclusivo", included: true },
        { id: "2", text: "Desenvolvimento Low-code de alta performance", included: true },
        { id: "3", text: "Integração com CRM", included: true },
        { id: "4", text: "Otimização SEO (Google)", included: true },
        { id: "5", text: "Suporte prioritário 24/7", included: false },
      ]);
    } else {
      setServiceType("Mídia Design");
      setShortSummary("Fortalecemos sua presença digital com identidade, consistência e estratégia visual profissional para suas redes sociais.");
      setProjectObjective("Gerar autoridade e conexão com seu público através de um design estratégico e presença constante nas redes.");
      setSetupFee("249");
      setMonthlyFee("369");
      setItems([
        { id: "1", text: "Design Estratégico de Posts (Feed)", included: true },
        { id: "2", text: "Criação de Stories Engajadores", included: true },
        { id: "3", text: "Identidade Visual e Padronização do Perfil", included: true },
        { id: "4", text: "BIO Estratégica com Links Otimizados", included: true },
        { id: "5", text: "Automação de DMs (Opcional)", included: false },
        { id: "6", text: "Relatório de Performance Mensal", included: false },
      ]);
    }
    toast.info(`Preset "${type === 'showroom' ? 'Showroom Digital' : 'Mídia Design'}" aplicado!`);
  };

  const handleEdit = (proposal: Proposal) => {
    setEditingId(proposal.id);
    setClientName(proposal.client_name);
    setClientCompanyName(proposal.client_company_name);
    setServiceType(proposal.service_type);
    setDescription(proposal.description);
    setShortSummary(proposal.short_summary || "");
    setProjectObjective(proposal.project_objective || "");
    setDetailedDescription(proposal.detailed_description || "");
    setAdditionalNotes(proposal.additional_notes || "");
    setProjectImages(proposal.project_images || []);
    setSetupFee(proposal.setup_fee);
    setMonthlyFee(proposal.monthly_fee);
    setObservations(proposal.observations || "");
    setStripeLink(proposal.stripe_link || "");
    setWhatsappLink(proposal.whatsapp_link || "");
    setItems(proposal.items);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    
    if (projectImages.length + files.length > 5) {
      toast.error("Limite de 5 imagens atingido!");
      return;
    }

    setUploading(true);
    const newImages = [...projectImages];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const fileExt = file.name.split('.').pop();
      const fileName = `${Math.random().toString(36).substring(2, 15)}.${fileExt}`;
      const filePath = `proposals/${fileName}`;

      try {
        const { error: uploadError } = await supabase.storage
          .from('proposal-images')
          .upload(filePath, file);

        if (uploadError) throw uploadError;

        const { data: { publicUrl } } = supabase.storage
          .from('proposal-images')
          .getPublicUrl(filePath);

        newImages.push(publicUrl);
      } catch (error: any) {
        toast.error(`Erro ao subir imagem: ${error.message}`);
      }
    }

    setProjectImages(newImages);
    setUploading(false);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const removeImage = (index: number) => {
    setProjectImages(projectImages.filter((_, i) => i !== index));
  };

  const handleGenerate = async () => {
    if (!clientName) {
      toast.error("O nome do cliente é obrigatório!");
      return;
    }

    if (!companyId) {
      toast.error("Erro ao identificar empresa. Por favor, recarregue a página.");
      return;
    }

    const slug = editingId 
      ? proposals.find(p => p.id === editingId)?.slug || `${clientName.toLowerCase().replace(/\s+/g, '-')}-${Math.random().toString(36).substring(2, 7)}`
      : `${clientName.toLowerCase().replace(/\s+/g, '-')}-${Math.random().toString(36).substring(2, 7)}`;

    const newProposal: Partial<Proposal> = {
      id: editingId || undefined,
      company_id: companyId,
      slug,
      client_name: clientName,
      client_company_name: clientCompanyName,
      service_type: serviceType,
      description,
      short_summary: shortSummary,
      project_objective: projectObjective,
      detailed_description: detailedDescription,
      additional_notes: additionalNotes,
      project_images: projectImages,
      items,
      setup_fee: setupFee,
      monthly_fee: monthlyFee,
      observations,
      stripe_link: stripeLink,
      whatsapp_link: whatsappLink,
      status: 'sent',
    };

    try {
      await saveProposal(newProposal);
      const data = await getProposals();
      setProposals(data as unknown as Proposal[]);
      toast.success(editingId ? "Proposta atualizada com sucesso!" : "Proposta gerada com sucesso!");
      if (!editingId) {
        navigate(`/proposta/${slug}`);
      } else {
        handleReset();
      }
    } catch (error: any) {
      if (error.message === 'Failed to fetch') {
        toast.error("Erro de conexão: Verifique se o Supabase está conectado corretamente.");
      } else {
        toast.error("Erro ao salvar proposta: " + error.message);
      }
    }
  };

  const handleApproveUser = async (userId: string) => {
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ is_approved: true })
        .eq('id', userId);

      if (error) throw error;

      toast.success("Usuário aprovado com sucesso!");
      setPendingUsers(pendingUsers.filter(u => u.id !== userId));
    } catch (error: any) {
      toast.error("Erro ao aprovar usuário: " + error.message);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/admin/login");
  };

  const filteredProposals = proposals
    .filter(p => 
      p.client_name.toLowerCase().includes(searchTerm.toLowerCase()) || 
      p.client_company_name?.toLowerCase().includes(searchTerm.toLowerCase())
    );

  const stats = {
    total: proposals.length,
    accepted: proposals.filter(p => p.status === 'accepted').length,
    totalValue: proposals.reduce((acc, p) => acc + (parseFloat(p.setup_fee) || 0), 0),
    sent: proposals.filter(p => p.status === 'sent').length
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center">Carregando...</div>;

  return (
    <div className="min-h-screen bg-background text-foreground p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        <header className="flex flex-col md:flex-row justify-between items-center gap-6 bg-card/50 p-6 rounded-3xl border border-border/50 backdrop-blur-sm">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-primary/10 rounded-2xl">
              <img 
                src="https://rmetppilvfrxosvxzhgj.supabase.co/storage/v1/object/public/message-attachments/3e1d0f68-ae64-48e7-9c04-34eb6dc6a30d/1776024336566_zeobqk_Logomarca_Studio_On_site.png" 
                alt="Studio On"
                className="h-8 w-auto"
              />
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Studio On Pro</h1>
              <p className="text-sm text-muted-foreground uppercase tracking-widest font-medium">Business Intelligence Dashboard</p>
            </div>
          </div>
          <div className="flex flex-wrap justify-center gap-3">
            <Button variant="outline" onClick={() => navigate('/')} className="gap-2 rounded-xl">
              <ExternalLink className="w-4 h-4" /> Ver Site
            </Button>
            <Button variant="destructive" onClick={handleLogout} className="gap-2 rounded-xl">
              <LogOut className="w-4 h-4" /> Sair
            </Button>
          </div>
        </header>

        <Tabs defaultValue="dashboard" className="space-y-8">
          <div className="flex justify-center md:justify-start overflow-x-auto pb-2">
            <TabsList className="bg-card/50 border border-border/50 p-1 h-auto gap-1 rounded-2xl backdrop-blur-sm">
              <TabsTrigger value="dashboard" className="gap-2 px-4 py-2.5 rounded-xl data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                <LayoutDashboard className="w-4 h-4" /> Dashboard
              </TabsTrigger>
              <TabsTrigger value="propostas" className="gap-2 px-4 py-2.5 rounded-xl data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                <FileText className="w-4 h-4" /> Propostas
              </TabsTrigger>
              <TabsTrigger value="recibos" onClick={() => navigate('/admin/recibos')} className="gap-2 px-4 py-2.5 rounded-xl">
                <FileCheck className="w-4 h-4" /> Recibos
              </TabsTrigger>
              {isAdmin && (
                <>
                  <TabsTrigger value="settings" className="gap-2 px-4 py-2.5 rounded-xl data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                    <Settings className="w-4 h-4" /> Configurações
                  </TabsTrigger>
                  <TabsTrigger value="users" className="gap-2 px-4 py-2.5 rounded-xl data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                    <ShieldCheck className="w-4 h-4" /> Aprovações
                    {pendingUsers.length > 0 && (
                      <span className="ml-1 bg-destructive text-destructive-foreground rounded-full px-1.5 py-0.5 text-[10px]">
                        {pendingUsers.length}
                      </span>
                    )}
                  </TabsTrigger>
                </>
              )}
            </TabsList>
          </div>

          <TabsContent value="dashboard" className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* Stats Overview */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card className="glass border-primary/20 bg-primary/5">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Total de Propostas</CardTitle>
                  <FileText className="w-4 h-4 text-primary" />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{stats.total}</div>
                  <p className="text-xs text-muted-foreground mt-1">Acumuladas no sistema</p>
                </CardContent>
              </Card>
              <Card className="glass border-green-500/20 bg-green-500/5">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Propostas Aprovadas</CardTitle>
                  <CheckCircle className="w-4 h-4 text-green-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{stats.accepted}</div>
                  <p className="text-xs text-muted-foreground mt-1">Conversão de {stats.total > 0 ? Math.round((stats.accepted / stats.total) * 100) : 0}%</p>
                </CardContent>
              </Card>
              <Card className="glass border-blue-500/20 bg-blue-500/5">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Valor em Negociação</CardTitle>
                  <TrendingUp className="w-4 h-4 text-blue-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">R$ {stats.totalValue.toLocaleString('pt-BR', { minimumFractionDigits: 0 })}</div>
                  <p className="text-xs text-muted-foreground mt-1">Considerando taxas de implantação</p>
                </CardContent>
              </Card>
              <Card className="glass border-amber-500/20 bg-amber-500/5">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Aguardando Retorno</CardTitle>
                  <Eye className="w-4 h-4 text-amber-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{stats.sent}</div>
                  <p className="text-xs text-muted-foreground mt-1">Propostas enviadas recentemente</p>
                </CardContent>
              </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 space-y-6">
                <h3 className="text-xl font-bold flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-primary" />
                  Atividade Recente
                </h3>
                <div className="glass rounded-3xl p-6 border border-border/50">
                  <div className="space-y-4">
                    {proposals.slice(0, 5).map(p => (
                      <div key={p.id} className="flex items-center justify-between p-3 rounded-xl hover:bg-primary/5 transition-colors border border-transparent hover:border-primary/20">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center font-bold text-primary">
                            {p.client_name[0]}
                          </div>
                          <div>
                            <p className="font-bold text-sm">{p.client_name}</p>
                            <p className="text-[10px] text-muted-foreground">{p.service_type} • {new Date(p.created_at).toLocaleDateString()}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-sm">R$ {p.setup_fee}</p>
                          <span className={`text-[9px] px-2 py-0.5 rounded-full font-bold uppercase ${
                            p.status === 'accepted' ? 'bg-green-500/20 text-green-500' : 'bg-amber-500/20 text-amber-500'
                          }`}>
                            {p.status}
                          </span>
                        </div>
                      </div>
                    ))}
                    {proposals.length === 0 && (
                      <p className="text-center py-8 text-muted-foreground italic">Nenhuma atividade recente encontrada.</p>
                    )}
                  </div>
                </div>
              </div>

              <div className="space-y-6">
                <h3 className="text-xl font-bold flex items-center gap-2">
                  <Plus className="w-5 h-5 text-primary" />
                  Atalhos Rápidos
                </h3>
                <div className="grid grid-cols-1 gap-4">
                  <Button 
                    className="h-20 text-lg font-bold rounded-2xl bg-gradient-primary glow-border"
                    onClick={() => {
                      const tabs = document.querySelector('[role="tablist"]');
                      const proposalsTab = tabs?.querySelector('[value="propostas"]') as HTMLElement;
                      proposalsTab?.click();
                    }}
                  >
                    <Plus className="mr-2" /> Nova Proposta
                  </Button>
                  <Button 
                    variant="outline" 
                    className="h-16 text-md font-bold rounded-2xl border-primary/20"
                    onClick={() => navigate('/admin/recibos')}
                  >
                    <FileCheck className="mr-2 text-primary" /> Gerenciar Recibos
                  </Button>
                  {isAdmin && (
                    <Button 
                      variant="outline" 
                      className="h-16 text-md font-bold rounded-2xl border-primary/20"
                      onClick={() => {
                        const tabs = document.querySelector('[role="tablist"]');
                        const settingsTab = tabs?.querySelector('[value="settings"]') as HTMLElement;
                        settingsTab?.click();
                      }}
                    >
                      <Settings className="mr-2 text-primary" /> Configurar Popup & Scripts
                    </Button>
                  )}
                </div>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="propostas" className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

            <div className="glass p-8 rounded-3xl glow-border space-y-8">
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold flex items-center gap-2">
                  {editingId ? <Edit2 className="w-6 h-6 text-primary" /> : <Plus className="w-6 h-6 text-primary" />}
                  {editingId ? "Editar Proposta" : "Nova Proposta"}
                </h2>
                {editingId ? (
                  <Button variant="ghost" onClick={handleReset}>Cancelar Edição</Button>
                ) : (
                  <div className="flex gap-2">
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="text-[10px] h-8"
                      onClick={() => applyPreset('showroom')}
                    >
                      Preset Showroom
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="text-[10px] h-8 border-primary/50 text-primary hover:bg-primary/10"
                      onClick={() => applyPreset('midia')}
                    >
                      Preset Mídia Design
                    </Button>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label>Nome do Cliente</Label>
                    <Input placeholder="Ex: João Silva" value={clientName} onChange={e => setClientName(e.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <Label>Nome da Empresa do Cliente</Label>
                    <Input placeholder="Ex: Tech Solutions" value={clientCompanyName} onChange={e => setClientCompanyName(e.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <Label>Tipo de Serviço</Label>
                    <Input placeholder="Ex: Showroom Digital" value={serviceType} onChange={e => setServiceType(e.target.value)} />
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label>Resumo curto da proposta (Max 280 carac.)</Label>
                    <Textarea 
                      placeholder="Um resumo matador para a capa..." 
                      maxLength={280}
                      className="min-h-[100px]"
                      value={shortSummary} 
                      onChange={e => setShortSummary(e.target.value)} 
                    />
                    <p className="text-[10px] text-right text-muted-foreground">{shortSummary.length}/280</p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label>Objetivo do projeto</Label>
                  <Textarea 
                    placeholder="O que o cliente busca alcançar?" 
                    className="min-h-[120px]"
                    value={projectObjective} 
                    onChange={e => setProjectObjective(e.target.value)} 
                  />
                </div>
                <div className="space-y-2">
                  <Label>Descrição detalhada</Label>
                  <Textarea 
                    placeholder="Detalhes técnicos, metodologia, etc..." 
                    className="min-h-[120px]"
                    value={detailedDescription} 
                    onChange={e => setDetailedDescription(e.target.value)} 
                  />
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <Label className="text-lg font-bold flex items-center gap-2">
                    <ImageIcon className="w-5 h-5 text-primary" />
                    Imagens do Projeto (Máx 5)
                  </Label>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={() => fileInputRef.current?.click()}
                    disabled={uploading || projectImages.length >= 5}
                    className="gap-2"
                  >
                    {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
                    Upload
                  </Button>
                  <input 
                    type="file" 
                    ref={fileInputRef} 
                    className="hidden" 
                    accept="image/jpeg,image/png,image/webp" 
                    multiple 
                    onChange={handleFileUpload}
                  />
                </div>
                
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                  {projectImages.map((img, index) => (
                    <div key={index} className="relative aspect-video rounded-xl overflow-hidden border border-border group">
                      <img src={img} alt={`Preview ${index}`} className="w-full h-full object-cover" />
                      <button 
                        onClick={() => removeImage(index)}
                        className="absolute top-1 right-1 bg-destructive text-destructive-foreground p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                  {projectImages.length === 0 && (
                    <div className="col-span-full py-8 border-2 border-dashed border-border rounded-2xl flex flex-col items-center justify-center text-muted-foreground">
                      <ImageIcon className="w-8 h-8 mb-2 opacity-20" />
                      <p className="text-sm">Nenhuma imagem adicionada</p>
                    </div>
                  )}
                </div>
              </div>

              <div className="space-y-4">
                <Label className="text-lg font-bold">Itens da Proposta (O que está incluso)</Label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {items.map(item => (
                    <div key={item.id} className="flex items-center gap-3 p-3 bg-secondary/20 rounded-xl border border-border/50">
                      <Checkbox checked={item.included} onCheckedChange={() => toggleItem(item.id)} />
                      <span className={`flex-1 text-sm ${item.included ? '' : 'text-muted-foreground line-through'}`}>{item.text}</span>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:bg-destructive/10" onClick={() => removeItem(item.id)}>
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                  <Button variant="outline" className="h-full border-dashed min-h-[46px]" onClick={addItem}>
                    <Plus className="w-4 h-4 mr-2" /> Adicionar Item
                  </Button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
                <div className="space-y-4">
                  <h3 className="font-bold flex items-center gap-2">
                    <ExternalLink className="w-4 h-4 text-primary" />
                    Valores
                  </h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Implantação (R$)</Label>
                      <Input placeholder="5.000,00" value={setupFee} onChange={e => setSetupFee(e.target.value)} />
                    </div>
                    <div className="space-y-2">
                      <Label>Mensal (R$)</Label>
                      <Input placeholder="497,00" value={monthlyFee} onChange={e => setMonthlyFee(e.target.value)} />
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="font-bold flex items-center gap-2">
                    <Send className="w-4 h-4 text-primary" />
                    Links & Obs
                  </h3>
                  <div className="space-y-4">
                    <Input placeholder="Link Stripe (Opcional)" value={stripeLink} onChange={e => setStripeLink(e.target.value)} />
                    <Input placeholder="Link WhatsApp" value={whatsappLink} onChange={e => setWhatsappLink(e.target.value)} />
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <Label>Observações Adicionais (Prazos, garantias, etc...)</Label>
                <Textarea placeholder="Prazos, garantias, etc..." value={additionalNotes} onChange={e => setAdditionalNotes(e.target.value)} />
              </div>

              <Button size="lg" className="w-full h-16 text-xl font-bold bg-gradient-primary glow-border" onClick={handleGenerate}>
                {editingId ? "SALVAR ALTERAÇÕES" : "GERAR PROPOSTA AGORA"}
                {editingId ? <Check className="ml-2 w-6 h-6" /> : <ExternalLink className="ml-2 w-6 h-6" />}
              </Button>
            </div>
          </div>

          {/* List Section */}
          <div className="space-y-6">
            <div className="flex flex-col gap-4">
              <h2 className="text-2xl font-bold">Propostas Enviadas</h2>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input 
                  placeholder="Buscar por cliente ou empresa..." 
                  className="pl-10"
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-4 max-h-[800px] overflow-y-auto pr-2 custom-scrollbar">
              {filteredProposals.length === 0 ? (
                <div className="text-center py-12 glass rounded-2xl">
                  <p className="text-muted-foreground">Nenhuma proposta encontrada.</p>
                </div>
              ) : (
                filteredProposals.map(p => (
                  <div key={p.id} className="glass p-5 rounded-2xl space-y-4 border border-border/50 hover:border-primary/50 transition-colors group">
                    <div className="flex justify-between items-start">
                      <div className="space-y-1">
                        <h4 className="font-bold text-lg group-hover:text-primary transition-colors">{p.client_name}</h4>
                        <p className="text-sm text-muted-foreground">{p.client_company_name}</p>
                      </div>
                      <div className="text-[10px] font-bold px-2 py-1 bg-primary/10 text-primary border border-primary/20 rounded-md uppercase tracking-wider">
                        {p.status}
                      </div>
                    </div>
                    
                    <div className="flex flex-wrap gap-2 pt-2">
                      <Button size="sm" variant="secondary" className="flex-1 gap-1 h-9" onClick={() => navigate(`/proposta/${p.slug}`)}>
                        <ExternalLink className="w-3.5 h-3.5" /> Ver
                      </Button>
                      <Button size="sm" variant="outline" className="flex-1 gap-1 h-9" onClick={() => handleEdit(p)}>
                        <Edit2 className="w-3.5 h-3.5" /> Editar
                      </Button>
                      <Button 
                        size="sm" 
                        variant="default" 
                        className="flex-1 gap-2 bg-primary/90 hover:bg-primary h-9" 
                        onClick={() => {
                          const url = `${window.location.origin}/proposta/${p.slug}`;
                          navigator.clipboard.writeText(url);
                          toast.success("Link da proposta copiado!");
                        }}
                      >
                        <Copy className="w-3.5 h-3.5" /> Copiar Link
                      </Button>
                    </div>
                    
                    <div className="flex gap-2">
                      <Button 
                        size="sm" 
                        variant="ghost" 
                        className="flex-1 gap-2 text-[10px] h-8 text-muted-foreground hover:text-primary" 
                        onClick={() => navigate('/admin/recibos', { 
                          state: { 
                            fromProposal: { 
                              client_name: p.client_name, 
                              amount: p.setup_fee, 
                              description: `Serviço de ${p.service_type} - Implantação` 
                            } 
                          } 
                        })}
                      >
                        <FileCheck className="w-3.5 h-3.5" /> Gerar Recibo
                      </Button>
                    </div>
                    
                    <div className="text-[10px] text-muted-foreground/60 flex justify-between pt-2 border-t border-border/30">
                      <span className={p.service_type === "Mídia Design" ? "text-primary font-bold" : ""}>{p.service_type}</span>
                      <span>{new Date(p.created_at).toLocaleDateString()}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
            </div>
          </TabsContent>

          <TabsContent value="settings" className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <Suspense fallback={<div className="flex items-center justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>}>
              <SiteSettings />
            </Suspense>
          </TabsContent>

          <TabsContent value="users" className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="space-y-8">
              <h2 className="text-2xl font-bold flex items-center gap-2">
                <Users className="w-6 h-6 text-primary" />
                Usuários Aguardando Aprovação
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {pendingUsers.length === 0 ? (
                  <div className="col-span-full py-20 glass rounded-3xl text-center border-dashed border-2">
                    <Users className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-20" />
                    <p className="text-muted-foreground">Nenhum usuário pendente de aprovação no momento.</p>
                  </div>
                ) : (
                  pendingUsers.map(user => (
                    <div key={user.id} className="glass p-6 rounded-2xl space-y-4 border border-border/50">
                      <div>
                        <h4 className="font-bold text-lg">{user.full_name || 'Usuário sem nome'}</h4>
                        <p className="text-sm text-muted-foreground">ID: {user.id.substring(0, 8)}...</p>
                      </div>
                      <Button className="w-full gap-2" onClick={() => handleApproveUser(user.id)}>
                        <Check className="w-4 h-4" /> Aprovar Cadastro
                      </Button>
                    </div>
                  ))
                )}
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default ProposalAdmin;

