export interface RegisterRequest { nom: string; email: string; password: string; }
export interface LoginRequest { email: string; password: string; }
export interface AuthResponse { token: string; type: string; id: number; nom: string; email: string; role: string; }
export interface BookRequest { titre: string; auteur: string; categorie?: string; isbn?: string; description?: string; quantite: number; }
export interface BookResponse { id: number; titre: string; auteur: string; categorie?: string; isbn?: string; description?: string; quantite: number; disponible: boolean; dateAjout: string; }
export interface UserResponse { id: number; nom: string; email: string; role: string; dateInscription: string; }
export interface UserUpdateRequest { nom: string; password?: string; }
export interface BorrowRequest { bookId: number; dateRetourPrevue: string; }
export interface BorrowResponse { id: number; dateEmprunt: string; dateRetourPrevue: string; dateRetourReelle?: string; statut: string; penalite: number; userId: number; userNom: string; bookId: number; bookTitre: string; }
export interface DashboardResponse { totalLivres: number; empruntsEnCours: number; empruntsEnRetard: number; totalMembres: number; retardataires: BorrowResponse[]; livresPlusEmpruntes: BookResponse[]; }
