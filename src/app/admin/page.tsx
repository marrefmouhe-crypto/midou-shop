import { isAdminServer } from "@/lib/auth";
import LoginForm from "./LoginForm";
import Dashboard from "@/components/admin/Dashboard";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const admin = await isAdminServer();
  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-black">لوحة تحكم <span className="gold-text">EI STORE</span></h1>
      {admin ? <Dashboard /> : <LoginForm />}
    </div>
  );
}
