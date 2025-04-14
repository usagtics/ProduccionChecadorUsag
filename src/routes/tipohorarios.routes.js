import { Router } from 'express';
import {
  getTipoHorarios,
  createTipoHorario,
  getTipoHorario,
  deleteTipoHorario,
  updateTipoHorario
} from '../controllers/tipohorario.controller.js';

const router = Router();

router.get('/tipohorarios', getTipoHorarios);
router.post('/tipohorarios', createTipoHorario);
router.get('/tipohorarios/:id', getTipoHorario);
router.delete('/tipohorarios/:id', deleteTipoHorario);
router.put('/tipohorarios/:id', updateTipoHorario);

export default router;
