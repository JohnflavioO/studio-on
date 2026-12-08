import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  Plus, 
  Trash2, 
  Download, 
  Copy, 
  Edit2, 
  LogOut, 
  LayoutDashboard, 
  Search, 
  X, 
  FileText, 
  ArrowLeft,
  Calendar,
  DollarSign,
  User,
  CreditCard,
  Check
} from "lucide-react";
import { toast } from "sonner";
import { useNavigate, useLocation } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Receipt, getReceipts, saveReceipt, getNextReceiptNumber } from "@/lib/receipts";
import AdminNav from "@/components/admin/AdminNav";
import AdminStats from "@/components/admin/AdminStats";
import { formatBRL, isThisMonth } from "@/lib/format";
import { useAdminTheme } from "@/hooks/useAdminTheme";
import { Receipt as ReceiptIcon, CalendarDays, Wallet, TrendingUp } from "lucide-react";
import { parseMoneyText } from "@/lib/studioOnApi";

const ReceiptAdmin = () => {
  useAdminTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const [loading, setLoading] = useState(true);
  const [companyId, setCompanyId] = useState<string | null>(null);
  const [receipts, setReceipts] = useState<Receipt[]>([]);
  const [receiptsApiError, setReceiptsApiError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [currentReceipt, setCurrentReceipt] = useState<Partial<Receipt>>({
    client_name: "",
    document: "",
    description: "",
    amount: 0,
    payment_method: "Pix",
    payment_date: new Date().toISOString().split('T')[0],
    receipt_number: "",
    notes: "",
    city: "",
    state: ""
  });

  const logoUrl = "/assets/logo-studio-on-receipt.png";

  useEffect(() => {
    const init = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
          navigate("/admin/login");
          return;
        }
        // Fetch profile to get company_id
        const { data: profile } = await supabase.from('profiles').select('company_id').eq('id', user.id).single();
        if (profile) setCompanyId(profile.company_id);
        
        // Leitura pela API AWS, com fallback para o Supabase
        const { data, apiError } = await getReceipts();
        setReceipts(data);
        setReceiptsApiError(apiError);

        // Check for passed state from proposal
        if (location.state?.fromProposal) {
          const { client_name, amount, description } = location.state.fromProposal;
          const nextNumber = await getNextReceiptNumber();
          setCurrentReceipt(prev => ({
            ...prev,
            client_name,
            // setup_fee vem como texto "197,90"; parseFloat cortaria os centavos
            amount: (() => { try { return parseMoneyText(amount) ?? 0; } catch { return 0; } })(),
            description,
            receipt_number: nextNumber
          }));
          setIsEditing(true);
        }
      } catch (err) {
        console.error("Init error:", err);
        toast.error("Erro ao carregar dados.");
      } finally {
        setLoading(false);
      }
    };
    init();
  }, [navigate, location]);

  const handleReset = async () => {
    const nextNumber = await getNextReceiptNumber();
    setCurrentReceipt({
      client_name: "",
      document: "",
      description: "",
      amount: 0,
      payment_method: "Pix",
      payment_date: new Date().toISOString().split('T')[0],
      receipt_number: nextNumber,
      notes: "",
      city: "",
      state: ""
    });
    setIsEditing(false);
  };

  const handleCreateNew = async () => {
    const nextNumber = await getNextReceiptNumber();
    setCurrentReceipt({
      client_name: "",
      document: "",
      description: "",
      amount: 0,
      payment_method: "Pix",
      payment_date: new Date().toISOString().split('T')[0],
      receipt_number: nextNumber,
      notes: "",
      city: "",
      state: ""
    });
    setIsEditing(true);
  };

  const handleEdit = (receipt: Receipt) => {
    setCurrentReceipt(receipt);
    setIsEditing(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSave = async () => {
    if (!currentReceipt.client_name || !currentReceipt.amount || !currentReceipt.description) {
      toast.error("Preencha todos os campos obrigatórios!");
      return;
    }

    try {
      await saveReceipt(currentReceipt);
      const { data, apiError } = await getReceipts();
      setReceipts(data);
      setReceiptsApiError(apiError);
      toast.success(currentReceipt.id ? "Recibo atualizado!" : "Recibo gerado!");
      setIsEditing(false);
      handleReset();
    } catch (err: any) {
      toast.error("Erro ao salvar recibo: " + err.message);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/admin/login");
  };

  const downloadPDF = () => {
    window.print();
  };

  const filteredReceipts = receipts.filter(r => 
    r.client_name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    r.receipt_number.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const thisYear = new Date().getFullYear();
  const amountOf = (r: Receipt) => Number(r.amount) || 0;
  const receivedMonth = receipts.filter((r) => isThisMonth(r.payment_date)).reduce((acc, r) => acc + amountOf(r), 0);
  const receivedYear = receipts
    .filter((r) => new Date(r.payment_date).getFullYear() === thisYear)
    .reduce((acc, r) => acc + amountOf(r), 0);
  const receivedAll = receipts.reduce((acc, r) => acc + amountOf(r), 0);
  const receiptStats = [
    { label: "Recibos", value: String(receipts.length), hint: "emitidos no total", icon: ReceiptIcon },
    { label: "Recebido no mês", value: formatBRL(receivedMonth), hint: "pela data do pagamento", icon: CalendarDays },
    { label: `Recebido em ${thisYear}`, value: formatBRL(receivedYear), hint: "pela data do pagamento", icon: Wallet },
    { label: "Ticket médio", value: formatBRL(receipts.length ? receivedAll / receipts.length : 0), hint: "por recibo", icon: TrendingUp },
  ];

  if (loading) return <div className="min-h-screen flex items-center justify-center">Carregando...</div>;

  return (
    <div className="min-h-screen bg-background text-foreground p-4 md:p-12 lg:pl-[calc(16rem+3rem)] print:p-0">
      <style>
        {`
          @media print {
            @page {
              margin: 0;
              size: A4 portrait;
            }
            .no-print { display: none !important; }
            .print-only { display: block !important; }
            body { background: white !important; }
            .receipt-paper {
              box-shadow: none !important;
              border: none !important;
              padding: 1.5cm !important;
              width: 100% !important;
              max-width: none !important;
              margin: 0 !important;
            }
          }
          .print-only { display: none; }
        `}
      </style>

      <div className="max-w-6xl mx-auto space-y-8 no-print">
        <AdminNav subtitle="Gestão de Comprovantes" />

        {!isEditing && <AdminStats stats={receiptStats} />}

        {receiptsApiError && (
          <div role="alert" className="rounded-xl border border-destructive/50 bg-destructive/10 text-destructive p-4 text-sm">
            {receiptsApiError}
          </div>
        )}

        {isEditing ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 animate-fade-in">
            {/* Form */}
            <div className="glass p-6 sm:p-8 rounded-3xl space-y-6">
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold flex items-center gap-2">
                  <Plus className="w-6 h-6 text-primary" />
                  {currentReceipt.id ? "Editar Recibo" : "Novo Recibo"}
                </h2>
                <Button variant="ghost" onClick={() => setIsEditing(false)}>Cancelar</Button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Nome do Cliente *</Label>
                  <Input 
                    placeholder="Nome completo" 
                    value={currentReceipt.client_name} 
                    onChange={e => setCurrentReceipt({...currentReceipt, client_name: e.target.value})} 
                  />
                </div>
                <div className="space-y-2">
                  <Label>CPF/CNPJ (Opcional)</Label>
                  <Input 
                    placeholder="000.000.000-00" 
                    value={currentReceipt.document} 
                    onChange={e => setCurrentReceipt({...currentReceipt, document: e.target.value})} 
                  />
                </div>
                <div className="space-y-2">
                  <Label>Valor Pago (R$) *</Label>
                  <Input 
                    type="number" 
                    placeholder="0,00" 
                    value={currentReceipt.amount} 
                    onChange={e => setCurrentReceipt({...currentReceipt, amount: parseFloat(e.target.value)})} 
                  />
                </div>
                <div className="space-y-2">
                  <Label>Data do Pagamento *</Label>
                  <Input 
                    type="date" 
                    value={currentReceipt.payment_date} 
                    onChange={e => setCurrentReceipt({...currentReceipt, payment_date: e.target.value})} 
                  />
                </div>
                <div className="space-y-2">
                  <Label>Forma de Pagamento</Label>
                  <Select 
                    value={currentReceipt.payment_method} 
                    onValueChange={v => setCurrentReceipt({...currentReceipt, payment_method: v})}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Pix">Pix</SelectItem>
                      <SelectItem value="Cartão de Crédito">Cartão de Crédito</SelectItem>
                      <SelectItem value="Transferência">Transferência</SelectItem>
                      <SelectItem value="Dinheiro">Dinheiro</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Número do Recibo</Label>
                  <Input 
                    value={currentReceipt.receipt_number} 
                    readOnly 
                    className="bg-secondary/50" 
                  />
                </div>
                <div className="space-y-2">
                  <Label>Cidade</Label>
                  <Input 
                    placeholder="Ex: São Paulo" 
                    value={currentReceipt.city} 
                    onChange={e => setCurrentReceipt({...currentReceipt, city: e.target.value})} 
                  />
                </div>
                <div className="space-y-2">
                  <Label>Estado (UF)</Label>
                  <Input 
                    placeholder="Ex: SP" 
                    maxLength={2}
                    value={currentReceipt.state} 
                    onChange={e => setCurrentReceipt({...currentReceipt, state: e.target.value})} 
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Descrição do Serviço *</Label>
                <Textarea 
                  placeholder="Descreva o serviço prestado..." 
                  value={currentReceipt.description} 
                  onChange={e => setCurrentReceipt({...currentReceipt, description: e.target.value})} 
                />
              </div>

              <div className="space-y-2">
                <Label>Observações (Opcional)</Label>
                <Textarea 
                  placeholder="Notas adicionais..." 
                  value={currentReceipt.notes} 
                  onChange={e => setCurrentReceipt({...currentReceipt, notes: e.target.value})} 
                />
              </div>

              <div className="flex gap-4">
                <Button className="flex-1 h-14 text-lg font-bold" onClick={handleSave}>
                  <Check className="mr-2" /> Salvar Recibo
                </Button>
              </div>
            </div>

            {/* Live Preview */}
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="font-bold text-muted-foreground uppercase tracking-widest text-xs">Prévia do Recibo</h3>
                <Button variant="outline" size="sm" onClick={downloadPDF} className="gap-2">
                  <Download className="w-4 h-4" /> Exportar PDF
                </Button>
              </div>
              
              <div className="bg-white text-black p-8 rounded-xl shadow-2xl receipt-paper min-h-[500px] flex flex-col font-serif">
                <div className="flex justify-between items-start mb-10">
                  <img src={logoUrl} alt="Studio On" className="h-14 w-auto" />
                  <div className="text-right">
                    <h2 className="text-2xl font-bold tracking-tighter">RECIBO</h2>
                    <p className="text-[10px] font-sans font-bold text-gray-400 uppercase tracking-widest">Nº {currentReceipt.receipt_number}</p>
                    <p className="text-[10px] font-sans text-gray-400">{currentReceipt.payment_date ? new Date(currentReceipt.payment_date + 'T12:00:00').toLocaleDateString('pt-BR') : ''}</p>
                  </div>
                </div>

                <div className="space-y-6 flex-1">
                  <div className="grid grid-cols-2 gap-8 border-b pb-6">
                    <div>
                      <label className="text-[10px] uppercase font-sans font-bold text-gray-400 block mb-1">Recebemos de</label>
                      <p className="font-bold text-lg">{currentReceipt.client_name || "—"}</p>
                      {currentReceipt.document && <p className="text-[10px] text-gray-500 font-sans">{currentReceipt.document}</p>}
                    </div>
                    <div className="text-right">
                      <label className="text-[10px] uppercase font-sans font-bold text-gray-400 block mb-1">Valor</label>
                      <p className="text-3xl font-black font-sans">R$ {currentReceipt.amount?.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
                    </div>
                  </div>

                  <div className="space-y-5">
                    <div>
                      <label className="text-[10px] uppercase font-sans font-bold text-gray-400 block mb-2">Referente a</label>
                      <p className="text-lg leading-relaxed">{currentReceipt.description || "—"}</p>
                    </div>

                    <div className="grid grid-cols-2 gap-8">
                      <div>
                        <label className="text-[10px] uppercase font-sans font-bold text-gray-400 block mb-1">Forma de Pagamento</label>
                        <p className="font-bold">{currentReceipt.payment_method}</p>
                      </div>
                    </div>

                    {currentReceipt.notes && (
                      <div className="bg-gray-50 p-4 rounded-lg">
                        <label className="text-[10px] uppercase font-sans font-bold text-gray-400 block mb-1">Observações</label>
                        <p className="text-sm italic text-gray-600">{currentReceipt.notes}</p>
                      </div>
                    )}
                  </div>
                </div>

                <div className="mt-16 pt-8 border-t flex justify-between items-end">
                  <div className="space-y-1">
                    <p className="font-bold text-sm">Studio On Design</p>
                    <p className="text-[10px] font-sans text-gray-500">CNPJ: 59.251.387/0001-00</p>
                    <p className="text-[10px] font-sans text-gray-400">contato@studioondesign.com.br</p>
                    {currentReceipt.city && (
                      <p className="text-[10px] font-sans text-gray-500">
                        {currentReceipt.city}{currentReceipt.state ? `, ${currentReceipt.state}` : ''}
                      </p>
                    )}
                  </div>
                  <div className="w-48 border-t border-black pt-2 text-center">
                    <p className="text-[10px] font-sans uppercase font-bold">Assinatura</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <h2 className="text-2xl font-bold">Recibos Emitidos</h2>
              <div className="flex w-full md:w-auto gap-3">
                <div className="relative flex-1 md:w-64">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input 
                    placeholder="Buscar cliente ou número..." 
                    className="pl-10"
                    value={searchTerm}
                    onChange={e => setSearchTerm(e.target.value)}
                  />
                </div>
                <Button onClick={handleCreateNew} className="gap-2">
                  <Plus className="w-4 h-4" /> Novo Recibo
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredReceipts.length === 0 ? (
                <div className="col-span-full py-20 glass rounded-3xl text-center">
                  <FileText className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-20" />
                  <p className="text-muted-foreground">Nenhum recibo encontrado.</p>
                </div>
              ) : (
                filteredReceipts.map(receipt => (
                  <div key={receipt.id} className="glass p-6 rounded-2xl space-y-4 hover:border-primary/50 transition-colors group">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="text-[10px] font-bold text-primary uppercase tracking-widest">{receipt.receipt_number}</p>
                        <h4 className="font-bold text-lg mt-1">{receipt.client_name}</h4>
                      </div>
                      <p className="font-bold text-xl">R$ {receipt.amount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
                    </div>
                    
                    <p className="text-sm text-muted-foreground line-clamp-2 min-h-[40px]">{receipt.description}</p>
                    
                    <div className="flex items-center gap-4 text-xs text-muted-foreground pt-2 border-t border-border/50">
                      <div className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {new Date(receipt.payment_date).toLocaleDateString('pt-BR')}
                      </div>
                      <div className="flex items-center gap-1">
                        <CreditCard className="w-3 h-3" />
                        {receipt.payment_method}
                      </div>
                    </div>

                    <div className="flex gap-2 pt-2">
                      <Button size="sm" variant="secondary" className="flex-1 gap-2" onClick={() => handleEdit(receipt)}>
                        <Edit2 className="w-3 h-3" /> Editar
                      </Button>
                      <Button size="sm" variant="outline" className="flex-1 gap-2" onClick={() => {
                        setCurrentReceipt(receipt);
                        setTimeout(() => window.print(), 100);
                      }}>
                        <Download className="w-3 h-3" /> PDF
                      </Button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>

      {/* Print View (Hidden on screen) */}
      <div className="print-only bg-white text-black p-0 min-h-screen">
        <div className="max-w-[21cm] mx-auto p-12 bg-white flex flex-col min-h-screen font-serif">
          <div className="flex justify-between items-start mb-16">
            <img src={logoUrl} alt="Studio On" className="h-20 w-auto" />
            <div className="text-right">
              <h2 className="text-4xl font-bold tracking-tighter">RECIBO</h2>
              <p className="text-base font-sans font-bold text-gray-400">Nº {currentReceipt.receipt_number}</p>
              <p className="text-sm font-sans text-gray-400">{currentReceipt.payment_date ? new Date(currentReceipt.payment_date + 'T12:00:00').toLocaleDateString('pt-BR') : ''}</p>
            </div>
          </div>

          <div className="space-y-12 flex-1">
            <div className="grid grid-cols-2 gap-12 border-b-2 border-gray-100 pb-12">
              <div>
                <label className="text-[11px] uppercase font-sans font-bold text-gray-400 block mb-2 tracking-widest">Recebemos de</label>
                <p className="font-bold text-2xl">{currentReceipt.client_name}</p>
                {currentReceipt.document && <p className="text-base text-gray-500 font-sans mt-1">{currentReceipt.document}</p>}
              </div>
              <div className="text-right">
                <label className="text-[11px] uppercase font-sans font-bold text-gray-400 block mb-2 tracking-widest">Valor</label>
                <p className="text-5xl font-black font-sans">R$ {currentReceipt.amount?.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
              </div>
            </div>

            <div className="space-y-10">
              <div>
                <label className="text-[11px] uppercase font-sans font-bold text-gray-400 block mb-4 tracking-widest">Referente a</label>
                <p className="text-xl leading-relaxed">{currentReceipt.description}</p>
              </div>

              <div className="flex gap-20">
                <div>
                  <label className="text-[11px] uppercase font-sans font-bold text-gray-400 block mb-2 tracking-widest">Forma de Pagamento</label>
                  <p className="text-lg font-bold">{currentReceipt.payment_method}</p>
                </div>
                <div>
                  <label className="text-[11px] uppercase font-sans font-bold text-gray-400 block mb-2 tracking-widest">Data</label>
                  <p className="text-lg font-bold">{currentReceipt.payment_date ? new Date(currentReceipt.payment_date + 'T12:00:00').toLocaleDateString('pt-BR') : ''}</p>
                </div>
              </div>

              {currentReceipt.notes && (
                <div className="bg-gray-50 p-8 rounded-lg border border-gray-100">
                  <label className="text-[11px] uppercase font-sans font-bold text-gray-400 block mb-2 tracking-widest">Observações Adicionais</label>
                  <p className="text-base italic text-gray-600 leading-relaxed">{currentReceipt.notes}</p>
                </div>
              )}
            </div>
          </div>

          <div className="mt-auto pt-16 border-t-2 border-gray-100 flex justify-between items-end">
            <div className="space-y-2">
              <p className="text-lg font-bold">Studio On Design</p>
              <p className="text-xs font-sans text-gray-500">CNPJ: 59.251.387/0001-00</p>
              <p className="text-xs font-sans text-gray-400">contato@studioondesign.com.br</p>
              <p className="text-xs font-sans text-gray-400">Fortaleza, Ceará — Brasil</p>
            </div>
            <div className="w-64 border-t-2 border-black pt-4 text-center">
              <p className="text-xs font-sans uppercase font-bold tracking-widest">Assinatura do Emissor</p>
            </div>
          </div>
          
          <div className="mt-8 text-center">
            <p className="text-[10px] font-sans text-gray-300 uppercase tracking-[0.5em]">Documento Digital Premium — Studio On Pro</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReceiptAdmin;
