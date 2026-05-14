const express = require('express');
const router = express.Router();
const userAuth = require('../middleware/userAuth');

// Função helper para enviar requisições ao Asaas
async function asaasRequest(endpoint, method = 'GET', body = null) {
  const url = `${process.env.ASAAS_URL || 'https://sandbox.asaas.com/api/v3'}${endpoint}`;
  
  const options = {
    method,
    headers: {
      'Content-Type': 'application/json',
      'access_token': process.env.ASAAS_API_KEY
    }
  };

  if (body) {
    options.body = JSON.stringify(body);
  }

  const response = await fetch(url, options);
  const data = await response.json();
  
  if (!response.ok) {
    throw new Error(data.errors?.[0]?.description || 'Erro no Asaas');
  }
  return data;
}

// Criar Cobrança (PIX, BOLETO ou CREDIT_CARD)
router.post('/create-payment', userAuth, async (req, res) => {
  const { products, billingType, customerName, customerEmail, customerCpf } = req.body;
  
  if (!process.env.ASAAS_API_KEY) {
    return res.status(500).json({ message: 'A chave da API do Asaas não está configurada (.env)' });
  }

  // Calcula o valor total com proteção extra
  const totalValue = products.reduce((acc, product) => {
    const price = parseFloat(product.price) || 0;
    const qty = parseInt(product.quantity) || 1;
    return acc + (price * qty);
  }, 0);

  try {
    // 1. Criar ou buscar o Cliente no Asaas
    // Idealmente você buscaria no seu banco se ele já tem um asaasCustomerId, mas vamos criar direto aqui.
    const customerResponse = await asaasRequest('/customers', 'POST', {
      name: customerName,
      email: customerEmail,
      cpfCnpj: customerCpf || '00000000000' // Cpf placeholder se n tiver, o asaas pode exigir
    });

    const customerId = customerResponse.id;

    // 2. Criar a cobrança
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + 3); // Vence em 3 dias

    const paymentBody = {
      customer: customerId,
      billingType: billingType || 'PIX', // PIX, BOLETO, CREDIT_CARD
      value: totalValue,
      dueDate: dueDate.toISOString().split('T')[0],
      description: `Pedido na Loja K10 - ${products.length} itens`,
    };

    const paymentResponse = await asaasRequest('/payments', 'POST', paymentBody);

    // Se for PIX, tentamos pegar o QR Code, se falhar, mandamos para a fatura
    if (billingType === 'PIX') {
      try {
        const qrCodeResponse = await asaasRequest(`/payments/${paymentResponse.id}/pixQrCode`, 'GET');
        return res.json({
          id: paymentResponse.id,
          invoiceUrl: paymentResponse.invoiceUrl,
          pix: qrCodeResponse
        });
      } catch (pixErr) {
        console.log('PIX QR Code failed, falling back to invoice:', pixErr.message);
        // Fallback: Retorna apenas a fatura se o QR Code falhar
        return res.json({
          id: paymentResponse.id,
          invoiceUrl: paymentResponse.invoiceUrl,
          pix: null 
        });
      }
    }

    res.json({
      id: paymentResponse.id,
      invoiceUrl: paymentResponse.invoiceUrl,
      bankSlipUrl: paymentResponse.bankSlipUrl,
      identificationField: paymentResponse.identificationField
    });

  } catch (err) {
    console.error('Asaas Error:', err);
    res.status(500).json({ message: err.message || 'Erro ao processar pagamento' });
  }
});

// Consultar status do pagamento
router.get('/status/:id', userAuth, async (req, res) => {
  try {
    const payment = await asaasRequest(`/payments/${req.params.id}`, 'GET');
    
    // Status possíveis no Asaas: PENDING, RECEIVED, CONFIRMED, OVERDUE, etc.
    const isPaid = ['RECEIVED', 'CONFIRMED'].includes(payment.status);
    
    res.json({
      status: payment.status,
      isPaid: isPaid
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
