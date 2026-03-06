export interface User { id: number; nom: string; email: string; role: string; dateInscription: string; }
export interface UserUpdateRequest { nom: string; password?: string; }
