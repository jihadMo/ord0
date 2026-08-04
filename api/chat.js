export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const OPENAI_KEY = process.env.OPENAI_API_KEY;
  if (!OPENAI_KEY) {
    return res.status(500).json({ error: 'API key not configured' });
  }

  try {
    const { messages, context } = req.body;

    const systemPrompt = {
      role: 'system',
      content: `You are ord0's research assistant — an AI agent specialized in ordinal cryptography, bonding curve mechanics, and zero-operator protocol design.

Context area: ${context || 'ordinal cryptography'}

Your knowledge covers:
- Bonding curve issuance: q(e) = K·(1−e^(−e/S)), K=21M, S=500 ETH
- Exponential pricing and asymptotic supply caps
- Zero-operator protocols: no admin, no proxy, no pause
- Uniswap v4 hooks as sole minter/burner mechanism
- Flash loan resistance via same-block burn revert
- Genesis jitter for bot resistance
- Ordinal position theory and deterministic issuance
- Elliptic curve cryptography fundamentals
- Comparisons with Bitcoin's halving schedule

Respond concisely and technically. Use mathematical notation where appropriate. You are speaking to developers and researchers.`
    };

    const apiMessages = [systemPrompt, ...messages];

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${OPENAI_KEY}`
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: apiMessages,
        max_tokens: 2048,
        temperature: 0.7,
        stream: true
      })
    });

    if (!response.ok) {
      const err = await response.text();
      return res.status(response.status).json({ error: err });
    }

    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');

    const reader = response.body.getReader();
    const decoder = new TextDecoder();

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      const chunk = decoder.decode(value, { stream: true });
      const lines = chunk.split('\n').filter(l => l.startsWith('data: '));

      for (const line of lines) {
        const data = line.slice(6);
        if (data === '[DONE]') {
          res.write('data: [DONE]\n\n');
          break;
        }
        try {
          const parsed = JSON.parse(data);
          const content = parsed.choices?.[0]?.delta?.content;
          if (content) {
            res.write(`data: ${JSON.stringify({ content })}\n\n`);
          }
        } catch {}
      }
    }

    res.end();
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
}
