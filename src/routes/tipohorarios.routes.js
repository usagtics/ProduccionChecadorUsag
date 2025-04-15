import { Router } from 'express';
import {
  getTipoHorarios,
  createTipoHorario,
  getTipoHorario,
  deleteTipoHorario,
  updateTipoHorario
} from '../controllers/tipohorario.controller.js';

const router = Router();

router.get('/', getTipoHorarios); // GET /api/tipohorarios
router.post('/', createTipoHorario); // POST /api/tipohorarios
router.get('/:id', getTipoHorario); // GET /api/tipohorarios/:id
router.delete('/:id', deleteTipoHorario); // DELETE /api/tipohorarios/:id
router.put('/:id', updateTipoHorario); // PUT /api/tipohorarios/:id

export default router;
