import crypto from "node:crypto";

export default async function handler(req, res) {

    if (req.method !== "POST") {
        return res.status(405).json({
            error: "Método não permitido"
        });
    }

    try {

        const { valor, nome, sobrenome, email, identificationType, identificationNumber } = req.body;

        if (!valor || !nome || !sobrenome || !email || !identificationType || !identificationNumber) {
            return res.status(400).json({
                error: "Dados obrigatórios não informados"
            });
        }

        const valorNumerico = Number(valor);

        if (!Number.isFinite(valorNumerico) || valorNumerico <= 0) {
            return res.status(400).json({
                error: "Valor inválido"
            });
        }

        // Remove pontos, traço e qualquer caractere não numérico do CPF,
        // mesmo que o frontend já tenha limpado (proteção extra caso a API
        // seja chamada diretamente).
        const cpfLimpo = String(identificationNumber).replace(/\D/g, "");

        if (cpfLimpo.length !== 11) {
            return res.status(400).json({
                error: "CPF inválido"
            });
        }

        const accessToken = process.env.MERCADOPAGO_ACCESS_TOKEN;

        if (!accessToken) {
            return res.status(500).json({
                error: "Access Token do Mercado Pago não configurado"
            });
        }

        const idempotencyKey = crypto.randomUUID();

        const order = {

            type: "online",

            total_amount: valorNumerico.toFixed(2),

            external_reference: `presente-casamento-${Date.now()}`,

            processing_mode: "automatic",

            transactions: {
                payments: [
                    {
                        amount: valorNumerico.toFixed(2),
                        payment_method: {
                            id: "pix",
                            type: "bank_transfer"
                        }
                    }
                ]
            },

            payer: {
                email: email,
                first_name: nome,
                last_name: sobrenome,
                identification: {
                    type: identificationType,
                    number: cpfLimpo
                }
            }

        };

        const response = await fetch("https://api.mercadopago.com/v1/orders", {

            method: "POST",

            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${accessToken}`,
                "X-Idempotency-Key": idempotencyKey
            },

            body: JSON.stringify(order)

        });

        const data = await response.json();

        if (!response.ok) {

            console.error("Erro Mercado Pago:", data);

            return res.status(response.status).json({
                error: data.message || "Erro ao criar pagamento",
                details: data
            });

        }

        const payment = data.transactions?.payments?.[0];
        const paymentMethod = payment?.payment_method;

        return res.status(200).json({

            success: true,

            order_id: data.id,

            payment_id: payment?.id,

            status: payment?.status,

            status_detail: payment?.status_detail,

            qr_code: paymentMethod?.qr_code,

            qr_code_base64: paymentMethod?.qr_code_base64,

            ticket_url: paymentMethod?.ticket_url

        });

    } catch (error) {

        console.error(error);

        return res.status(500).json({
            error: "Erro interno ao criar pagamento"
        });

    }

}