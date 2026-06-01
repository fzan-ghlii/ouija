const express = require('express');
const cors = require('cors');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const path = require('path');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

// Menyajikan file statis (index.html dan asset lainnya jika ada)
app.use(express.static(path.join(__dirname)));

const PORT = process.env.PORT || 3000;

// Mengambil API Key dari file .env (atau Environment Variables di Vercel)
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

app.post('/ask', async (req, res) => {
    const { question } = req.body;

    if (!question) {
        return res.status(400).json({ error: "Pertanyaan kosong." });
    }

    try {
        const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash-lite" });

        const prompt = `Instruksi: Anda adalah roh yang berkomunikasi melalui papan Ouija. Jawablah pertanyaan dengan nada gaib, mistis, dan sangat singkat (maksimal 2 kalimat). Gunakan gaya bahasa Indonesia kuno/baku. Dilarang menggunakan emoji atau tanda kurung.\n\nPertanyaan Manusia: ${question}`;

        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();

        res.json({ answer: text });

    } catch (error) {
        console.error("Error Gemini SDK:", error);
        res.status(500).json({ error: error.message });
    }
});

// Route utama untuk memuat UI HTML jika diakses melalui browser
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, () => {
    console.log(`Server Roh Ouija berjalan di http://localhost:${PORT}`);
});

// Wajib ditambahkan agar Vercel dapat membaca Express app sebagai serverless function
module.exports = app;