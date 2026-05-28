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
  Search, 
  X, 
  FileText, 
  History,
  Check
} from "lucide-react";
import { toast } from "sonner";
import { useNavigate, useLocation } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Receipt, getReceipts, saveReceipt, getNextReceiptNumber } from "@/lib/receipts";
import AdminLayout from "@/components/admin/AdminLayout";

const ReceiptAdmin = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [loading, setLoading] = useState(true);
  const [receipts, setReceipts] = useState<Receipt[]>([]);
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

  useEffect(() => {
    const init = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
          navigate("/admin/login");
          return;
        }
        
        const data = await getReceipts();
        setReceipts(data as any);

        if (location.state?.fromProposal) {
          const { client_name, amount, description } = location.state.fromProposal;
          const nextNumber = await getNextReceiptNumber();
          setCurrentReceipt(prev => ({
            ...prev,
            client_name,
            amount: parseFloat(amount) || 0,
            description,
            receipt_number: nextNumber
          }));
          setIsEditing(true);
        }
      } catch (err) {
        toast.error("Erro ao carregar dados.");
      } finally {
        setLoading(false);
      }
    };
    init();
  }, [navigate, location]);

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
    if (!currentReceipt.client_name || !currentReceipt.amount) {
      toast.error("Preencha os campos obrigatórios!");
      return;
    }

    try {
      await saveReceipt(currentReceipt);
      const data = await getReceipts();
      setReceipts(data as any);
      toast.success("Salvo com sucesso!");
      setIsEditing(false);
    } catch (err: any) {
      toast.error("Erro ao salvar.");
    }
  };

  const filteredReceipts = receipts.filter(r => 
    r.client_name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    r.receipt_number.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) return <div className="min-h-screen flex items-center justify-center">Carregando...</div>;

  return (
    <AdminLayout>
      <div className="space-y-12">
        <section className="space-y-6">
          <div className="flex justify-between items-center">
            <h1 className="text-3xl font-bold tracking-tight">Recibos</h1>
            {!isEditing && (
              <Button onClick={handleCreateNew} className="gap-2">
                <Plus className="w-4 h-4" /> Novo Recibo
              </Button>
            )}
          </div>

          {isEditing && (
            <div className="glass p-8 rounded-3xl glow-border space-y-6 animate-fade-in">
              <div className="flex justify-between items-center">
                <h2 className="text-xl font-bold">Informações do Recibo</h2>
                <Button variant="ghost" onClick={() => setIsEditing(false)}>Cancelar</Button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Cliente</Label>
                  <Input value={currentReceipt.client_name} onChange={e => setCurrentReceipt({...currentReceipt, client_name: e.target.value})} />
                </div>
                <div className="space-y-2">
                  <Label>Valor (R$)</Label>
                  <Input type="number" value={currentReceipt.amount} onChange={e => setCurrentReceipt({...currentReceipt, amount: parseFloat(e.target.value)})} />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label>Descrição</Label>
                  <Textarea value={currentReceipt.description} onChange={e => setCurrentReceipt({...currentReceipt, description: e.target.value})} />
                </div>
              </div>
              <Button className="w-full h-14 text-lg font-bold" onClick={handleSave}>
                <Check className="mr-2" /> Salvar Recibo
              </Button>
            </div>
          )}
        </section>

        <section id="historico" className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-bold flex items-center gap-2">
              <History className="w-6 h-6 text-primary" />
              Histórico de Recibos
            </h2>
            <div className="relative w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input 
                placeholder="Buscar..." 
                className="pl-10"
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredReceipts.length === 0 ? (
              <div className="col-span-full py-20 glass rounded-3xl text-center">
                <p className="text-muted-foreground">Nenhum recibo encontrado.</p>
              </div>
            ) : (
              filteredReceipts.map(receipt => (
                <div key={receipt.id} className="glass p-6 rounded-2xl space-y-4 border border-border/50 hover:border-primary/50 transition-all">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="text-[10px] font-bold text-primary uppercase">{receipt.receipt_number}</p>
                      <h4 className="font-bold text-lg">{receipt.client_name}</h4>
                    </div>
                    <p className="font-bold">R$ {receipt.amount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
                  </div>
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline" className="flex-1" onClick={() => handleEdit(receipt)}>Editar</Button>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </AdminLayout>
  );
};

export default ReceiptAdmin;