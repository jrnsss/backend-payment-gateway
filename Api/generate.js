import midtransClient from 'midtrans-client';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_KEY
);

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method Not Allowed' });
  }

  const { name, email, amount, order_id } = req.body;

  if (!name || !email || !amount || !order_id) {
    return res.status(400).json({ message: 'Missing required fields' });
  }

  const snap = new midtransClient.Snap({
    isProduction: false,
    serverKey: process.env.MIDTRANS_SERVER_KEY,
  });

  const parameter = {
    transaction_details: {
      order_id: order_id,
      gross_amount: amount,
    },
    customer_details: {
      first_name: name,
      email: email,
    },
  };

  try {
    const transaction = await snap.createTransaction(parameter);
    const { token, redirect_url } = transaction;

    await supabase.from('transactions').insert([
      {
        order_id,
        name,
        email,
        amount,
        payment_url: redirect_url,
      }
    ]);

    return res.status(200).json({
      success: true,
      token,
      redirect_url
    });

  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message,
    });
  }
}