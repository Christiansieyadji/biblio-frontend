export interface Book { id: number; titre: string; auteur: string; categorie: string; isbn: string; description: string; quantite: number; disponible: boolean; dateAjout: string; }
export interface BookRequest { titre: string; auteur: string; categorie?: string; isbn?: string; description?: string; quantite: number; }
