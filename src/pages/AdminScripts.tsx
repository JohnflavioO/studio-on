import AdminLayout from "@/components/admin/AdminLayout";
import SiteSettings from "@/components/admin/SiteSettings";

const AdminScripts = () => {
  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Scripts do Site</h1>
          <p className="text-muted-foreground">Gerencie scripts externos e integrações do seu site.</p>
        </div>
        <SiteSettings />
      </div>
    </AdminLayout>
  );
};

export default AdminScripts;