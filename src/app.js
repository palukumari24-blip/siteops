import 'dotenv/config';
import express from 'express';
import cookieParser from 'cookie-parser';
import routes from './routes/index.js';
import { errorHandler } from './middleware/errorHandler.js';

export const app = express();

app.use(express.json());
app.use(cookieParser());
app.use('/api', routes);
app.use((req, res) => res.status(404).json({ error: 'Not found' }));
app.use(errorHandler);