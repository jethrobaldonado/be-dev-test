import express, { Request, Response } from 'express';
import routes from './routes/routes';
import cors from "cors";

const app = express();
app.use(cors({
    origin: "*",
    credentials: false
}));

app.use(express.json());

app.use(routes);

app.get('/health', (_: Request, res: Response) => res.send('OK'));

app.listen(3000, () => console.log('Server is running on port 3000'));