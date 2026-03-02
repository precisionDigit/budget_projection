import api from './api';

// Mapping des clés localStorage vers les endpoints API Quarkus
const endpointMap: Record<string, string> = {
    'exercices_budgetaires': '/admin/exercices',
    'cadrages': '/admin/cadrages',
    'types_rubriques': '/admin/types-rubriques',
    'regies': '/admin/regies',
    'rubriques': '/regie/param/rubriques',
    'facteurs': '/regie/param/facteurs',
    'hypotheses': '/projection/hypotheses',
    'recettes_historiques': '/regie/data/recettes'
};

export class GenericService<T extends { id: number | string }> {
    private endpoint: string;

    constructor(key: string) {
        // Utilise la correspondance ou convertit le nom en endpoint
        this.endpoint = endpointMap[key] || `/${key.replace(/_/g, '-')}`;
    }

    async getAll(): Promise<T[]> {
        try {
            const response = await api.get<T[]>(this.endpoint);
            return response.data;
        } catch (error) {
            console.error(`Erreur lors de la récupération des données depuis ${this.endpoint}:`, error);
            throw error;
        }
    }

    async create(item: Omit<T, 'id'>): Promise<T> {
        try {
            const response = await api.post<T>(this.endpoint, item);
            return response.data;
        } catch (error) {
            console.error(`Erreur lors de la création:`, error);
            throw error;
        }
    }

    async update(id: number | string, item: Partial<T>): Promise<T> {
        try {
            const response = await api.put<T>(`${this.endpoint}/${id}`, item);
            return response.data;
        } catch (error) {
            console.error(`Erreur lors de la mise à jour:`, error);
            throw error;
        }
    }

    async delete(id: number | string): Promise<void> {
        try {
            await api.delete(`${this.endpoint}/${id}`);
        } catch (error) {
            console.error(`Erreur lors de la suppression:`, error);
            throw error;
        }
    }

    // Méthode pour compatibilité avec l'ancien code
    async getItems(): Promise<T[]> {
        return this.getAll();
    }

    // Méthode save pour compatibilité (non utilisée avec l'API)
    async save(_items: T[]): Promise<void> {
        console.warn('La méthode save() n\'est plus utilisée avec l\'API. Utilisez create(), update(), ou delete() à la place.');
    }
}
