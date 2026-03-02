import { GenericService } from './GenericService';
import { Rubrique } from '../models/Rubrique';

export const RubriqueService = new GenericService<Rubrique>('rubriques');
