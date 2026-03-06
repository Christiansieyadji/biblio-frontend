export interface LoginRequest { email: string; password: string; }
export interface RegisterRequest { nom: string; email: string; password: string; }
export interface AuthResponse { token: string; type: string; id: number; nom: string; email: string; role: string; }
