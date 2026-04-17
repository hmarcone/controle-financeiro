// frontend/services/bff.ts

import { cookies } from "next/headers";

export const bff = {
  async executeLogin(formData: FormData) {
const email = formData.get("email")?.toString().trim();
    const password = formData.get("password")?.toString().trim();

    // Agora, se for só espaços, o .trim() transforma em "" e o if captura
    if (!email || !password) {
      return { success: false, message: "Preencha todos os campos corretamente (espaços não valem!)." };
    }

    try {
      const res = await fetch("http://localhost:5000/api/login", {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }), // Enviando apenas o necessário
        cache: 'no-store'
      });

      const rawBody = await res.text();
      
      if (!res.ok) {
        // Tenta extrair a mensagem de erro do backend ou usa uma padrão
        const errorData = rawBody ? JSON.parse(rawBody) : {};
        return { success: false, message: errorData.message || "Erro ao autenticar" };
      }

      const data = JSON.parse(rawBody);
      
      if (data.token) {
        const cookieStore = await cookies();
        cookieStore.set("session_token", data.token, {
          httpOnly: true, // Segurança: impede que o JS do navegador leia o cookie
          secure: process.env.NODE_ENV === "production",
          path: "/",      // Torna o cookie disponível em todas as rotas
          maxAge: 60 * 60 * 8, // 8 horas de validade
        });
        
        return { success: true };
      }

    } catch (error) {
      // Aqui tratamos se o backend (porta 5000) estiver desligado
      console.error("Erro de conexão com a API:", error);
      return { success: false, message: "O servidor de autenticação está offline." };
    }
  }
};