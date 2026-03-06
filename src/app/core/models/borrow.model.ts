export interface Borrow { id: number; dateEmprunt: string; dateRetourPrevue: string; dateRetourReelle?: string; statut: 'EN_COURS' | 'RETOURNE' | 'EN_RETARD'; penalite: number; userId: number; userNom: string; bookId: number; bookTitre: string; }
export interface BorrowRequest { bookId: number; dateRetourPrevue: string; }
