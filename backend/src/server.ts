import express from 'express';
import cors from 'cors';
import jwt from 'jsonwebtoken';
import { financeData } from './database.js'; // PRECISA DO .js NO FINAL

const app = express();
const SECRET = "minha_chave_secreta_123";

app.use(cors());
app.use(express.json());

// Rota de Login
app.post('/api/login', (req, res) => {

  const email = req.body.email?.toString().trim();
  const password = req.body.password?.toString().trim();  
  // const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: "E-mail e senha são obrigatórios e não podem ser vazios." });
  }

  if (email === "admin@admin.com" && password === "123456") {
    const token = jwt.sign({ email }, SECRET, { expiresIn: '1h' });
    return res.json({ token });
  }
  return res.status(401).json({ message: "Usuário ou senha inválidos" });
});

// Rota de Finanças (Protegida)
app.get('/api/finances', (req, res) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ message: "Não autorizado" });
  
  try {
    jwt.verify(token, SECRET);
    return res.json(financeData);
  } catch (err) {
    return res.status(401).json({ message: "Token inválido" });
  }
});

const PORT = 5000;
app.listen(PORT, () => console.log(`🚀 Backend on port ${PORT}`));