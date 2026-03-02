import { GenericService } from './GenericService';
import { Regie } from '../models/Regie';

export const RegieService = new GenericService<Regie>('regies');
