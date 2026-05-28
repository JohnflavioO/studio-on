import { useState, useEffect } from "react";
import AdminLayout from "@/components/admin/AdminLayout";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { UserCheck, UserX, Loader2 } from "lucide-react";

const AdminApprovals = () => {
  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState<any[]>([]);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('is_approved', false);
    
    if (error) {
      toast.error("Erro ao carregar usuários.");
    } else {
      setUsers(data || []);
    }
    setLoading(false);
  };

  const handleApprove = async (userId: string) => {
    const { error } = await supabase
      .from('profiles')
      .update({ is_approved: true })
      .eq('id', userId);

    if (error) {
      toast.error("Erro ao aprovar usuário.");
    } else {
      toast.success("Usuário aprovado!");
      setUsers(users.filter(u => u.id !== userId));
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Aprovações de Usuários</h1>
          <p className="text-muted-foreground">Novos cadastros que aguardam autorização para acessar o painel.</p>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : users.length === 0 ? (
          <div className="glass p-12 rounded-3xl text-center">
            <UserCheck className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-20" />
            <p className="text-muted-foreground">Nenhum usuário pendente de aprovação.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {users.map((user) => (
              <div key={user.id} className="glass p-6 rounded-2xl space-y-4 border border-border hover:border-primary/50 transition-all">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-lg">
                    {user.full_name?.charAt(0) || 'U'}
                  </div>
                  <div>
                    <h3 className="font-bold">{user.full_name || 'Sem nome'}</h3>
                    <p className="text-xs text-muted-foreground">{new Date(user.created_at).toLocaleDateString()}</p>
                  </div>
                </div>
                
                <div className="flex gap-2">
                  <Button 
                    className="flex-1 gap-2" 
                    onClick={() => handleApprove(user.id)}
                  >
                    <UserCheck className="w-4 h-4" /> Aprovar
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

export default AdminApprovals;