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
  Settings,
  ShieldCheck,
  FileText,
  CheckCircle,
  TrendingUp,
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
        if (userError || !user) { navigate("/admin/login"); return; }
        const [profileResponse, proposalsResponse] = await Promise.all([
          supabase.from('profiles').select('*').eq('id', user.id).maybeSingle(),
          getProposals()
        ]);
        let profile = profileResponse.data;
        if (!profile) {
          const { data: newCompany } = await supabase.from('companies').insert({ name: "Minha Empresa", slug: `company-${user.id.substring(0, 8)}` }).select().single();
          const { data: newProfile } = await supabase.from('profiles').insert({ id: user.id, company_id: newCompany?.id, full_name: user.email?.split('@')[0] }).select().single();
          profile = newProfile;
        }
        if (profile) {
          setIsAdmin('is_admin' in profile ? !!profile.is_admin : true);
          if (('is_admin' in profile ? !!profile.is_admin : true)) {
            supabase.from('profiles').select('*').then(({ data: users }) => {
              const pending = users?.filter(u => 'is_approved' in u ? u.is_approved === false : false) || [];
              setPendingUsers(pending);
            });
          }
          if (profile.company_id) {
            setCompanyId(profile.company_id);
            setProposals(proposalsResponse as unknown as Proposal[]);
          }
        }
      } catch (err) { console.error(err); } finally { setLoading(false); }
    };
    init();
  }, [navigate]);

  const toggleItem = (id: string) => setItems(items.map(item => item.id === id ? { ...item, included: !item.included } : item));
  const addItem = () => { const text = prompt("Nome do item:"); if (text) setItems([...items, { id: Date.now().toString(), text, included: true }]); };
  const removeItem = (id: string) => setItems(items.filter(item => item.id !== id));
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
    setItems([{ id: "1", text: "Design Premium e Exclusivo", included: true }, { id: "2", text: "Desenvolvimento Low-code de alta performance", included: true }, { id: "3", text: "Integração com CRM", included: true }, { id: "4", text: "Otimização SEO (Google)", included: true }, { id: "5", text: "Suporte prioritário 24/7", included: false }]);
  };
  const applyPreset = (type: 'showroom' | 'midia') => {
    if (type === 'showroom') {
      setServiceType("Showroom Digital");
      setShortSummary("Transformamos sua vitrine física em uma experiência digital de alto impacto.");
      setProjectObjective("Criar uma plataforma de vendas online de alta performance.");
      setSetupFee("997");
      setMonthlyFee("297");
    } else {
      setServiceType("Mídia Design");
      setShortSummary("Fortalecemos sua presença digital com identidade e estratégia visual.");
      setProjectObjective("Gerar autoridade e conexão com seu público.");
      setSetupFee("249");
      setMonthlyFee("369");
    }
  };
  const handleEdit = (proposal: Proposal) => {
    setEditingId(proposal.id);
    setClientName(proposal.client_name);
    setClientCompanyName(proposal.client_company_name || "");
    setServiceType(proposal.service_type || "");
    setDescription(proposal.description || "");
    setShortSummary(proposal.short_summary || "");
    setProjectObjective(proposal.project_objective || "");
    setDetailedDescription(proposal.detailed_description || "");
    setAdditionalNotes(proposal.additional_notes || "");
    setProjectImages(proposal.project_images || []);
    setSetupFee(proposal.setup_fee || "");
    setMonthlyFee(proposal.monthly_fee || "");
    setObservations(proposal.observations || "");
    setStripeLink(proposal.stripe_link || "");
    setWhatsappLink(proposal.whatsapp_link || "");
    setItems(proposal.items as ProposalItem[]);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setUploading(true);
    const newImages = [...projectImages];
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const filePath = `proposals/${Math.random()}.${file.name.split('.').pop()}`;
      const { error } = await supabase.storage.from('proposal-images').upload(filePath, file);
      if (!error) {
        const { data } = supabase.storage.from('proposal-images').getPublicUrl(filePath);
        newImages.push(data.publicUrl);
      }
    }
    setProjectImages(newImages);
    setUploading(false);
  };
  const removeImage = (index: number) => setProjectImages(projectImages.filter((_, i) => i !== index));
  const handleGenerate = async () => {
    if (!clientName || !companyId) return;
    const slug = editingId ? proposals.find(p => p.id === editingId)?.slug || `${clientName.toLowerCase().replace(/\s+/g, '-')}-${Math.random().toString(36).substring(2, 7)}` : `${clientName.toLowerCase().replace(/\s+/g, '-')}-${Math.random().toString(36).substring(2, 7)}`;
    await saveProposal({ id: editingId || undefined, company_id: companyId, slug, client_name: clientName, client_company_name: clientCompanyName, service_type: serviceType, description, short_summary: shortSummary, project_objective: projectObjective, detailed_description: detailedDescription, additional_notes: additionalNotes, project_images: projectImages, items, setup_fee: setupFee, monthly_fee: monthlyFee, observations, stripe_link: stripeLink, whatsapp_link: whatsappLink, status: 'sent' });
    const data = await getProposals();
    setProposals(data as unknown as Proposal[]);
    toast.success("Proposta salva!");
    handleReset();
  };
  const handleApproveUser = async (userId: string) => {
    await supabase.from('profiles').update({ is_approved: true }).eq('id', userId);
    toast.success("Usuário aprovado!");
    setPendingUsers(pendingUsers.filter(u => u.id !== userId));
  };
  const handleLogout = async () => { await supabase.auth.signOut(); navigate("/admin/login"); };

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
              <img src="https://rmetppilvfrxosvxzhgj.supabase.co/storage/v1/object/public/message-attachments/3e1d0f68-ae64-48e7-9c04-34eb6dc6a30d/1776024336566_zeobqk_Logomarca_Studio_On_site.png" alt="Studio On" className="h-8 w-auto" />
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Studio On Pro</h1>
              <p className="text-sm text-muted-foreground uppercase tracking-widest font-medium">Business Intelligence Dashboard</p>
            </div>
          </div>
          <div className="flex flex-wrap justify-center gap-3">
            <Button variant="outline" onClick={() => navigate('/')} className="gap-2 rounded-xl"><ExternalLink className="w-4 h-4" /> Ver Site</Button>
            <Button variant="destructive" onClick={handleLogout} className="gap-2 rounded-xl"><LogOut className="w-4 h-4" /> Sair</Button>
          </div>
        </header>

        <Tabs defaultValue="dashboard" className="space-y-8">
          <div className="flex justify-center md:justify-start overflow-x-auto pb-2">
            <TabsList className="bg-card/50 border border-border/50 p-1 h-auto gap-1 rounded-2xl backdrop-blur-sm">
              <TabsTrigger value="dashboard" className="gap-2 px-4 py-2.5 rounded-xl data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"><LayoutDashboard className="w-4 h-4" /> Dashboard</TabsTrigger>
              <TabsTrigger value="propostas" className="gap-2 px-4 py-2.5 rounded-xl data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"><FileText className="w-4 h-4" /> Propostas</TabsTrigger>
              <TabsTrigger value="recibos" onClick={() => navigate('/admin/recibos')} className="gap-2 px-4 py-2.5 rounded-xl"><FileCheck className="w-4 h-4" /> Recibos</TabsTrigger>
              {isAdmin && (
                <>
                  <TabsTrigger value="settings" className="gap-2 px-4 py-2.5 rounded-xl data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"><Settings className="w-4 h-4" /> Configurações</TabsTrigger>
                  <TabsTrigger value="users" className="gap-2 px-4 py-2.5 rounded-xl data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"><ShieldCheck className="w-4 h-4" /> Aprovações</TabsTrigger>
                </>
              )}
            </TabsList>
          </div>

          <TabsContent value="dashboard" className="space-y-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card className="glass border-primary/20 bg-primary/5"><CardHeader className="flex flex-row items-center justify-between pb-2"><CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Total de Propostas</CardTitle><FileText className="w-4 h-4 text-primary" /></CardHeader><CardContent><div className="text-3xl font-bold">{stats.total}</div></CardContent></Card>
              <Card className="glass border-green-500/20 bg-green-500/5"><CardHeader className="flex flex-row items-center justify-between pb-2"><CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Propostas Aprovadas</CardTitle><CheckCircle className="w-4 h-4 text-green-500" /></CardHeader><CardContent><div className="text-3xl font-bold">{stats.accepted}</div></CardContent></Card>
              <Card className="glass border-blue-500/20 bg-blue-500/5"><CardHeader className="flex flex-row items-center justify-between pb-2"><CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Valor em Negociação</CardTitle><TrendingUp className="w-4 h-4 text-blue-500" /></CardHeader><CardContent><div className="text-3xl font-bold">R$ {stats.totalValue.toLocaleString('pt-BR')}</div></CardContent></Card>
              <Card className="glass border-amber-500/20 bg-amber-500/5"><CardHeader className="flex flex-row items-center justify-between pb-2"><CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Aguardando Retorno</CardTitle><Eye className="w-4 h-4 text-amber-500" /></CardHeader><CardContent><div className="text-3xl font-bold">{stats.sent}</div></CardContent></Card>
            </div>
          </TabsContent>

          <TabsContent value="propostas" className="space-y-8">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 glass p-8 rounded-3xl space-y-6">
                <h2 className="text-2xl font-bold">{editingId ? "Editar Proposta" : "Nova Proposta"}</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input placeholder="Nome do Cliente" value={clientName} onChange={e => setClientName(e.target.value)} />
                  <Input placeholder="Empresa" value={clientCompanyName} onChange={e => setClientCompanyName(e.target.value)} />
                  <Input placeholder="Serviço" value={serviceType} onChange={e => setServiceType(e.target.value)} />
                  <Input placeholder="Setup Fee" value={setupFee} onChange={e => setSetupFee(e.target.value)} />
                </div>
                <Textarea placeholder="Descrição" value={description} onChange={e => setDescription(e.target.value)} />
                <Button onClick={handleGenerate} className="w-full">Salvar Proposta</Button>
              </div>
              <div className="space-y-4">
                <h3 className="font-bold">Propostas Recentes</h3>
                {proposals.map(p => (
                  <div key={p.id} className="glass p-4 rounded-xl flex justify-between items-center">
                    <span>{p.client_name}</span>
                    <Button variant="ghost" size="sm" onClick={() => handleEdit(p)}><Edit2 className="w-4 h-4" /></Button>
                  </div>
                ))}
              </div>
            </div>
          </TabsContent>

          <TabsContent value="settings" className="space-y-8">
            <Suspense fallback={<Loader2 className="animate-spin" />}><SiteSettings /></Suspense>
          </TabsContent>

          <TabsContent value="users" className="space-y-8">
            <div className="glass p-8 rounded-3xl">
              <h2 className="text-2xl font-bold mb-6">Aprovação de Usuários</h2>
              {pendingUsers.map(user => (
                <div key={user.id} className="flex justify-between items-center p-4 border-b">
                  <span>{user.full_name}</span>
                  <Button onClick={() => handleApproveUser(user.id)}>Aprovar</Button>
                </div>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default ProposalAdmin;
