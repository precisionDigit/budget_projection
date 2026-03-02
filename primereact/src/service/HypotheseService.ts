import { GenericService } from './GenericService';
import { Hypothese } from '../models/Hypothese';

export const HypotheseService = new GenericService<Hypothese>('hypotheses');
