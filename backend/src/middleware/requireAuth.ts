import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

declare global {
  namespace Express {
    interface Request {
      user?: any;
    }
  }
}

export const requireAuth = (req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;
  
  if (!authHeader) {
    return res.status(401).json({ message: 'Autorização negada: Nenhum token fornecido.' });
  }

  const parts = authHeader.split(' ');

  if(parts.length !== 2){
    return res.status(401).json({ message: 'Erro no token: formato inválido.' });
  }

  const [scheme, token] = parts;

  if (!/^Bearer$/i.test(scheme)) {
    return res.status(401).json({ message: 'Erro no token: formato inválido.' });
  }
  
  jwt.verify(token, process.env.JWT_SECRET as string, (err, decodedPayload) => {
    if (err) {
      return res.status(401).json({ message: 'Token inválido ou expirado.' });
    }
    req.user = decodedPayload;
    
    return next();
  });
}

export const requireRole = (requireRole: string) => {
  return (req: Request, res: Response, next: NextFunction) => {

    const user = req.user;

    if (!user || user.role !== requireRole) {
      return res.status(403).json({ message: 'Acesso negado: Permissões insuficientes.' });
    }

    return next();
  };
}