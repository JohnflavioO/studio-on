import { useState, useEffect, useRef, lazy, Suspense } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
  Eye,
  History,
  ArrowRight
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
  const [whatsappLink, setWhatsappLink] = useState("https://wa.me/5585999132494");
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
          navigate("/admin/login");
          return;
        }

        const [profileResponse, proposalsResponse] = await Promise.all([
          supabase.from('profiles').select('*').eq('id', user.id).maybeSingle(),
          getProposals()
        ]);

        let profile = profileResponse.data;

        if (profileResponse.error) {
          console.error("Profile error:", profileResponse.error);
          toast.error("Erro ao carregar perfil.");
          setLoading(false);
          return;
        }

        if (!profile) {
          // Attempt to create fallback profile
          const { data: newCompany } = await supabase
            .from('companies')
            .insert({ 
              name: user.user_metadata?.company_name || "Minha Empresa",
              slug: `company-${user.id.substring(0, 8)}`
            })
            .select()
            .single();

          const { data: newProfile } = await supabase
            .from('profiles')
            .insert({
              id: user.id,
              company_id: newCompany?.id,
              full_name: user.user_metadata?.full_name || user.email?.split('@')[0],
              is_approved: true,
              is_admin: true
            })
            .select()
            .single();
          profile = newProfile;
        }

        if (profile) {
          setIsAdmin(!!profile.is_admin);
          if (profile.is_admin) {
            const { data: users } = await supabase.from('profiles').select('*');
            setPendingUsers(users?.filter(u => u.is_approved === false) || []);
          }

          if (profile.is_approved === false) {
            await supabase.auth.signOut();
            toast.error("Sua conta ainda não foi aprovada.");
            navigate("/admin/login");
            return;
          }

          if (profile.company_id) {
            setCompanyId(profile.company_id);
            setProposals(proposalsResponse as unknown as Proposal[]);
          }
        }
      } catch (err) {
        console.error("Unexpected error in init:", err);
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
      setShortSummary("Transformamos sua vitrine física em uma experiência digital de alto impacto.");
      setSetupFee("997");
      setMonthlyFee("297");
    } else {
      setServiceType("Mídia Design");
      setShortSummary("Fortalecemos sua presença digital com estratégia visual profissional.");
      setSetupFee("249");
      setMonthlyFee("369");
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
    setUploading(true);
    const newImages = [...projectImages];
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const fileName = `${Math.random().toString(36).substring(2, 15)}.${file.name.split('.').pop()}`;
      try {
        const { error } = await supabase.storage.from('proposal-images').upload(`proposals/${fileName}`, file);
        if (error) throw error;
        const { data: { publicUrl } } = supabase.storage.from('proposal-images').getPublicUrl(`proposals/${fileName}`);
        newImages.push(publicUrl);
      } catch (error: any) {
        toast.error(`Erro ao subir imagem: ${error.message}`);
      }
    }
    setProjectImages(newImages);
    setUploading(false);
  };

  const handleGenerate = async () => {
    if (!clientName || !companyId) {
      toast.error("Nome do cliente obrigatório!");
      return;
    }
    const slug = editingId 
      ? proposals.find(p => p.id === editingId)?.slug || `${clientName.toLowerCase().replace(/\s+/g, '-')}-${Date.now().toString(36)}`
      : `${clientName.toLowerCase().replace(/\s+/g, '-')}-${Date.now().toString(36)}`;

    const newProposal: Partial<Proposal> = {
      id: editingId || undefined,
      company_id: companyId,
      slug,
      client_name: clientName,
      client_company_name: clientCompanyName,
      service_type: serviceType,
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
      setProposals(await getProposals() as unknown as Proposal[]);
      toast.success(editingId ? "Atualizada!" : "Gerada!");
      if (!editingId) navigate(`/proposta/${slug}`);
      else handleReset();
    } catch (error: any) {
      toast.error("Erro: " + error.message);
    }
  };

  const handleApproveUser = async (userId: string) => {
    const { error } = await supabase.from('profiles').update({ is_approved: true }).eq('id', userId);
    if (!error) {
      toast.success("Aprovado!");
      setPendingUsers(pendingUsers.filter(u => u.id !== userId));
    }
  };

  const filteredProposals = proposals.filter(p => 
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
      <div className="max-w-7xl mx-auto space-y-12">
        {/* Header */}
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
              <h1 className="text-2xl font-bold">Painel Studio On</h1>
              <p className="text-xs text-muted-foreground uppercase tracking-widest font-medium">Business Intelligence</p>
            </div>
          </div>
          <div className="flex flex-wrap justify-center gap-3">
            <Button variant="outline" onClick={() => navigate('/')} className="gap-2 rounded-xl">
              <ExternalLink className="w-4 h-4" /> Ver Site
            </Button>
            <Button variant="outline" onClick={() => navigate('/admin/recibos')} className="gap-2 rounded-xl">
              <FileCheck className="w-4 h-4" /> Recibos
            </Button>
            <Button variant="destructive" onClick={() => supabase.auth.signOut().then(() => navigate('/admin/login'))} className="gap-2 rounded-xl">
              <LogOut className="w-4 h-4" /> Sair
            </Button>
          </div>
        </header>

        {/* Stats Section */}
        <section className="space-y-6">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-6 h-6 text-primary" />
            <h2 className="text-2xl font-bold">Visão Geral</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="glass border-primary/20 bg-primary/5">
              <CardHeader className="pb-2"><CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Total</CardTitle></CardHeader>
              <CardContent><div className="text-3xl font-bold">{stats.total}</div></CardContent>
            </Card>
            <Card className="glass border-green-500/20 bg-green-500/5">
              <CardHeader className="pb-2"><CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Aprovadas</CardTitle></CardHeader>
              <CardContent><div className="text-3xl font-bold">{stats.accepted}</div></CardContent>
            </Card>
            <Card className="glass border-blue-500/20 bg-blue-500/5">
              <CardHeader className="pb-2"><CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Valor em Negociação</CardTitle></CardHeader>
              <CardContent><div className="text-3xl font-bold">R$ {stats.totalValue.toLocaleString('pt-BR')}</div></CardContent>
            </Card>
            <Card className="glass border-amber-500/20 bg-amber-500/5">
              <CardHeader className="pb-2"><CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Aguardando</CardTitle></CardHeader>
              <CardContent><div className="text-3xl font-bold">{stats.sent}</div></CardContent>
            </Card>
          </div>
        </section>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Column: Proposals List & History */}
          <div className="lg:col-span-4 space-y-8">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold flex items-center gap-2">
                <History className="w-6 h-6 text-primary" /> Histórico
              </h2>
            </div>
            
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input 
                placeholder="Buscar cliente..." 
                className="pl-10 rounded-xl"
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
              />
            </div>

            <div className="space-y-4 max-h-[1200px] overflow-y-auto pr-2 custom-scrollbar">
              {filteredProposals.length === 0 ? (
                <div className="text-center py-12 glass rounded-2xl border-dashed border-2">
                  <p className="text-muted-foreground">Nenhuma proposta.</p>
                </div>
              ) : (
                filteredProposals.map(p => (
                  <div key={p.id} className="glass p-5 rounded-2xl border border-border/50 hover:border-primary/50 transition-all space-y-4 group">
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="font-bold text-lg">{p.client_name}</h4>
                        <p className="text-xs text-muted-foreground">{p.client_company_name}</p>
                      </div>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${p.status === 'accepted' ? 'bg-green-500/20 text-green-500' : 'bg-primary/20 text-primary'}`}>
                        {p.status}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <Button size="sm" variant="secondary" className="flex-1 h-8" onClick={() => navigate(`/proposta/${p.slug}`)}>Ver</Button>
                      <Button size="sm" variant="outline" className="flex-1 h-8" onClick={() => handleEdit(p)}>Editar</Button>
                      <Button size="sm" variant="ghost" className="flex-1 h-8" onClick={() => {
                        navigator.clipboard.writeText(`${window.location.origin}/proposta/${p.slug}`);
                        toast.success("Copiado!");
                      }}><Copy className="w-3.5 h-3.5" /></Button>
                    </div>
                    <div className="text-[10px] text-muted-foreground pt-2 border-t border-border/30 flex justify-between">
                      <span>{p.service_type}</span>
                      <span>{new Date(p.created_at).toLocaleDateString()}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Right Column: Create/Edit Form */}
          <div className="lg:col-span-8 space-y-8">
            <div className="glass p-8 rounded-3xl glow-border space-y-8">
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold flex items-center gap-2">
                  {editingId ? <Edit2 className="w-6 h-6 text-primary" /> : <Plus className="w-6 h-6 text-primary" />}
                  {editingId ? "Editar Proposta" : "Nova Proposta"}
                </h2>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={() => applyPreset('showroom')}>Preset Showroom</Button>
                  <Button variant="outline" size="sm" onClick={() => applyPreset('midia')}>Preset Mídia</Button>
                  {editingId && <Button variant="ghost" size="sm" onClick={handleReset}>Cancelar</Button>}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label>Nome do Cliente</Label>
                    <Input value={clientName} onChange={e => setClientName(e.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <Label>Empresa</Label>
                    <Input value={clientCompanyName} onChange={e => setClientCompanyName(e.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <Label>Serviço</Label>
                    <Input value={serviceType} onChange={e => setServiceType(e.target.value)} />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Resumo (Capa)</Label>
                  <Textarea value={shortSummary} onChange={e => setShortSummary(e.target.value)} className="min-h-[135px]" />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label>Objetivo</Label>
                  <Textarea value={projectObjective} onChange={e => setProjectObjective(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>Descrição Detalhada</Label>
                  <Textarea value={detailedDescription} onChange={e => setDetailedDescription(e.target.value)} />
                </div>
              </div>

              <div className="space-y-4">
                <Label className="flex justify-between items-center">
                  Imagens (Máx 5)
                  <Button variant="outline" size="sm" onClick={() => fileInputRef.current?.click()} disabled={uploading || projectImages.length >= 5}>
                    {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />} Upload
                  </Button>
                </Label>
                <input type="file" ref={fileInputRef} className="hidden" accept="image/*" multiple onChange={handleFileUpload} />
                <div className="grid grid-cols-5 gap-2">
                  {projectImages.map((img, i) => (
                    <div key={i} className="relative aspect-video rounded-lg overflow-hidden border">
                      <img src={img} className="w-full h-full object-cover" />
                      <Button size="icon" variant="destructive" className="absolute top-0 right-0 h-6 w-6 rounded-none" onClick={() => setProjectImages(projectImages.filter((_, idx) => idx !== i))}><X className="w-3 h-3" /></Button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-4">
                <Label>O que está incluso</Label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {items.map(item => (
                    <div key={item.id} className="flex items-center gap-2 p-2 bg-secondary/20 rounded-lg border">
                      <Checkbox checked={item.included} onCheckedChange={() => toggleItem(item.id)} />
                      <span className="flex-1 text-sm">{item.text}</span>
                      <Button variant="ghost" size="icon" className="h-6 w-6 text-destructive" onClick={() => removeItem(item.id)}><Trash2 className="w-3 h-3" /></Button>
                    </div>
                  ))}
                  <Button variant="outline" size="sm" onClick={addItem}>+ Item</Button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2"><Label>Implantação (R$)</Label><Input value={setupFee} onChange={e => setSetupFee(e.target.value)} /></div>
                <div className="space-y-2"><Label>Mensal (R$)</Label><Input value={monthlyFee} onChange={e => setMonthlyFee(e.target.value)} /></div>
              </div>

              <Button size="lg" className="w-full h-16 text-xl font-bold bg-gradient-primary" onClick={handleGenerate}>
                {editingId ? "SALVAR ALTERAÇÕES" : "GERAR PROPOSTA"}
                <ArrowRight className="ml-2" />
              </Button>
            </div>

            {/* Admin Only Sections */}
            {isAdmin && (
              <div className="space-y-12 pt-12 border-t border-border/50">
                <section>
                  <Suspense fallback={<Loader2 className="animate-spin" />}>
                    <SiteSettings />
                  </Suspense>
                </section>

                <section className="space-y-6">
                  <h2 className="text-2xl font-bold flex items-center gap-2">
                    <ShieldCheck className="w-6 h-6 text-primary" /> Aprovações Pendentes
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {pendingUsers.length === 0 ? (
                      <p className="text-muted-foreground italic">Ninguém aguardando.</p>
                    ) : (
                      pendingUsers.map(u => (
                        <div key={u.id} className="glass p-4 rounded-xl flex justify-between items-center">
                          <span>{u.full_name || u.id.substring(0,8)}</span>
                          <Button size="sm" onClick={() => handleApproveUser(u.id)}>Aprovar</Button>
                        </div>
                      ))
                    )}
                  </div>
                </section>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProposalAdmin;
