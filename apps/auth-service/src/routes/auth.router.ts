import express from 'express';
import { userRegistration } from '../controllers/auth.controller';

const router: express.Router = express.Router();

router.post('/user-registration', userRegistration);

export default router;
