import { createClient } from '@supabase/supabase-js';
import midtransClient from 'midtrans-client';

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_KEY
);

const core = new midtransClient.CoreApi({
  isProduction: false,
  serverKey: process.env.MIDTRANS_SERVER_KEY,
  clientKey: process.env.MIDTRANS_CLIENT_KEY
});

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method Not Allowed' });
  }

  try {
    const statusResponse = await core.transaction.notification(req.body);
    const { order_id, transaction_status, fraud_status } = statusResponse;

    await supabase
      .from('transactions')
      .update({
        transaction_status,
        fraud_status
      })
      .eq('order_id', order_id);

    return res.status(200).json({ message: 'Webhook received', status: transaction_status });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
}