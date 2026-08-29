const express = require("express");
const path = require("path");

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "1mb" }));
app.use(express.static(path.join(__dirname, "public")));

app.post("/translate", async (req, res) => {
    try {
        const { text, source, target } = req.body;

        if (!text || !target) {
            return res.status(400).json({
                success: false,
                error: "Text and target language are required."
            });
        }

        if (text.length > 5000) {
            return res.status(400).json({
                success: false,
                error: "Text cannot exceed 5000 characters."
            });
        }

        const sourceLanguage = source === "auto" ? "en" : source;

        const url =
            `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${sourceLanguage}|${target}`;

        console.log(`Translating: ${sourceLanguage} → ${target}`);

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error(`Translation service returned ${response.status}`);
        }

        const data = await response.json();

        if (!data.responseData?.translatedText) {
            throw new Error("No translation returned.");
        }

        res.json({
            success: true,
            translation: data.responseData.translatedText
        });

    } catch (error) {
        console.error("Translation error:", error.message);

        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

app.listen(PORT, () => {
    console.log(`LinguaFlow running at http://localhost:${PORT}`);
});