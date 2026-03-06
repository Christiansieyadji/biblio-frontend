import { Book } from './book.model';
import { Borrow } from './borrow.model';
export interface Dashboard { totalLivres: number; empruntsEnCours: number; empruntsEnRetard: number; totalMembres: number; retardataires: Borrow[]; livresPlusEmpruntes: Book[]; }
