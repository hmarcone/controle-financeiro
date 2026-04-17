import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
// IMPORTAÇÃO AQUI:
import { FinanceItem } from "@/interfaces/finance";

export default async function DashboardPage() {
  // 2. Verificação de Autenticação
  const cookieStore = await cookies();
  const token = cookieStore.get("session_token")?.value;

  // Se não houver token, redireciona para o login imediatamente
  if (!token) {
    redirect("/login");
  }

  // 3. Busca de dados no Backend (Porta 5000)
  // BREAKPOINT AQUI: Verifique se a variável 'token' acima está preenchida
  const res = await fetch("http://localhost:5000/api/finances", {
    headers: { 
      Authorization: `Bearer ${token}` 
    },
    cache: 'no-store' // Garante que os dados sejam sempre novos
  });

  if (!res.ok) {
    // Se o token expirou ou é inválido, limpa e sai
    redirect("/login");
  }

  const finances: FinanceItem[] = await res.json();

  // 4. Função de Logout (Server Action)
  async function handleLogout() {
    "use server";
    const cookieStore = await cookies();
    cookieStore.delete("session_token");
    redirect("/login");
  }

  return (
    <div className="min-h-screen bg-slate-50 p-8">
      <div className="max-w-4xl mx-auto space-y-8">
        
        {/* Cabeçalho */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Dashboard</h1>
            <p className="text-slate-500">Bem-vindo ao seu controle financeiro</p>
          </div>
          <form action={handleLogout}>
            <Button variant="destructive">Sair</Button>
          </form>
        </div>

        {/* Lista de Lançamentos */}
        <div className="grid gap-4">
          <h2 className="text-xl font-semibold text-slate-800">Últimos Lançamentos</h2>
          
          {finances.map((item: FinanceItem) => (
            <Card key={item.id} className="hover:shadow-md transition-shadow">
              <CardContent className="flex justify-between items-center p-6">
                <div className="space-y-1">
                  <p className="font-medium text-slate-900">{item.description}</p>
                  <p className="text-sm text-slate-500">{item.date}</p>
                </div>
                
                <div className={`text-lg font-bold ${
                  item.type === 'income' ? 'text-green-600' : 'text-red-600'
                }`}>
                  {item.type === 'income' ? '+ ' : '- '}
                  {new Intl.NumberFormat('pt-BR', {
                    style: 'currency',
                    currency: 'BRL'
                  }).format(item.value)}
                </div>
              </CardContent>
            </Card>
          ))}

          {finances.length === 0 && (
            <p className="text-center text-slate-500 py-10">Nenhum lançamento encontrado.</p>
          )}
        </div>
      </div>
    </div>
  );
}