import { GenericService } from './GenericService';
import { Facteur } from '../models/Facteur';

export const FacteurService = new GenericService<Facteur>('facteurs');
