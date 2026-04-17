import { bff } from "@/services/bff";
import { redirect } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";

// 1. Tipagem correta para Next.js 15: searchParams é uma Promise
interface LoginPageProps {
  searchParams: Promise<{ error?: string }>;
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  // 2. O "Pulo do Gato": Você PRECISA dar await no searchParams agora
  const params = await searchParams;
  const errorMessage = params.error;

  async function handleLogin(formData: FormData) {
    "use server";
    const result = await bff.executeLogin(formData);
    if (result.success) {
      redirect("/dashboard");
    } else {
      // Redireciona passando o erro na URL
      redirect(`/login?error=${encodeURIComponent(result.message)}`);
    }
  }

  return (
    <div className="flex h-screen items-center justify-center bg-gray-100">
      <Card className="w-[350px]">
        <CardHeader>
          <CardTitle>Acesso ao Sistema</CardTitle>
        </CardHeader>
        <CardContent>
          <form action={handleLogin} className="space-y-4">
            {/* 3. Usamos a variável que extraímos com await */}
            {errorMessage && (
              <Alert variant="destructive">
                <AlertDescription>{errorMessage}</AlertDescription>
              </Alert>
            )}
            
            <div className="grid gap-2">
              <Label htmlFor="email">E-mail</Label>
              <Input id="email" name="email" type="email" defaultValue="admin@admin.com" required />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="password">Senha</Label>
              <Input id="password" name="password" type="password" required />
            </div>
            <Button type="submit" className="w-full">Entrar</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}