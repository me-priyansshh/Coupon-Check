import express from 'express';
import cors from 'cors';
import router from './routes/coupon.route.js';

const app = express();
app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
  res.send('Welcome to the Coupon Management API');
});

app.use('/api/coupons', router);

app.listen(3000, () => {
  console.log('Server is running on port http://localhost:3000');
});