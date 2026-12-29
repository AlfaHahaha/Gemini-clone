export default async function handler(req, res) {
  // Hanya izinkan method POST
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  try {
    // Ambil data dari request
    const { message, history = [] } = req.body;
    
    // Siapkan kunci API dari environment variable Vercel
    const apiKey = process.env.OPENROUTER_API_KEY;

    if (!apiKey) {
      return res.status(500).json({ error: 'API Key belum diatur di Environment Variables' });
    }

    // Siapkan payload untuk OpenRouter
    // History berisi percakapan sebelumnya agar AI ingat konteks
    const messages = [
      ...history,
      { role: "user", content: message }
    ];

    // Panggil API OpenRouter
    const response = await fetch("https://api.openrouter.ai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "https://your-domain.vercel.app", // Ganti dengan domain Vercelmu
        "X-Title": "Unfiltered Bot"
      },
      body: JSON.stringify({
        model: "meta-llama/llama-3-8b-instruct", // Model unfiltred populer
        messages: messages,
        max_tokens: 1000
      })
    });

    const data = await response.json();

    if (data.choices && data.choices[0]) {
      const aiResponse = data.choices[0].message.content;
      return res.status(200).json({ reply: aiResponse });
    } else {
      return res.status(500).json({ error: "Gagal mendapatkan respons dari AI", details: data });
    }

  } catch (error) {
    return res.status(500).json({ error: "Terjadi kesalahan server", details: error.message });
  }
}
