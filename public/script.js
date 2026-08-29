const sourceText = document.getElementById("sourceText");
const translatedText = document.getElementById("translatedText");
const sourceLanguage = document.getElementById("sourceLanguage");
const targetLanguage = document.getElementById("targetLanguage");
const translateBtn = document.getElementById("translateBtn");
const translateLabel = document.getElementById("translateLabel");
const loadingSpinner = document.getElementById("loadingSpinner");
const translationStatus = document.getElementById("translationStatus");
const sourceCount = document.getElementById("sourceCount");
const toast = document.getElementById("toast");

sourceText.addEventListener("input", () => {
    sourceCount.textContent = `${sourceText.value.length} / 5000`;
});

translateBtn.addEventListener("click", translateText);

async function translateText() {
    const text = sourceText.value.trim();
    const source = sourceLanguage.value;
    const target = targetLanguage.value;

    if (!text) {
        showToast("Please enter some text first.");
        return;
    }

    if (source !== "auto" && source === target) {
        translatedText.textContent = text;
        translatedText.classList.remove("empty");
        translationStatus.textContent = "Completed";
        return;
    }

    translateBtn.disabled = true;
    translateLabel.classList.add("hidden");
    loadingSpinner.classList.remove("hidden");
    translationStatus.textContent = "Translating...";

    try {
        const response = await fetch("/translate", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                text,
                source,
                target
            })
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(
                data.error || "Translation failed."
            );
        }

        translatedText.textContent = data.translation;
        translatedText.classList.remove("empty");
        translationStatus.textContent = "Completed";

        saveHistory(
            text,
            data.translation,
            source,
            target
        );

        showToast("Translation completed.");

    } catch (error) {
        console.error(error);

        translatedText.textContent =
            "Unable to translate the text. Please try again.";

        translatedText.classList.add("empty");
        translationStatus.textContent = "Failed";

        showToast(error.message);

    } finally {
        translateBtn.disabled = false;
        translateLabel.classList.remove("hidden");
        loadingSpinner.classList.add("hidden");
    }
}

document.getElementById("clearSource").addEventListener(
    "click",
    () => {
        sourceText.value = "";
        sourceCount.textContent = "0 / 5000";
    }
);

document.getElementById("copyBtn").addEventListener(
    "click",
    async () => {
        if (
            translatedText.classList.contains("empty")
        ) {
            showToast("Nothing to copy.");
            return;
        }

        await navigator.clipboard.writeText(
            translatedText.textContent
        );

        showToast("Translation copied.");
    }
);

document.getElementById("swapBtn").addEventListener(
    "click",
    () => {
        if (sourceLanguage.value === "auto") {
            showToast(
                "Select a source language before swapping."
            );
            return;
        }

        const oldSource = sourceLanguage.value;

        sourceLanguage.value = targetLanguage.value;
        targetLanguage.value = oldSource;

        if (
            !translatedText.classList.contains("empty")
        ) {
            const oldText = sourceText.value;

            sourceText.value =
                translatedText.textContent;

            translatedText.textContent = oldText;

            sourceCount.textContent =
                `${sourceText.value.length} / 5000`;
        }
    }
);

document.getElementById("sourceSpeak").addEventListener(
    "click",
    () => speak(
        sourceText.value,
        sourceLanguage.value
    )
);

document.getElementById("targetSpeak").addEventListener(
    "click",
    () => {
        if (
            !translatedText.classList.contains("empty")
        ) {
            speak(
                translatedText.textContent,
                targetLanguage.value
            );
        }
    }
);

function speak(text, language) {
    if (!text.trim()) {
        showToast("Nothing to listen to.");
        return;
    }

    const locales = {
        en: "en-US",
        bn: "bn-BD",
        hi: "hi-IN",
        ur: "ur-PK",
        ar: "ar-SA",
        fr: "fr-FR",
        de: "de-DE",
        es: "es-ES",
        it: "it-IT",
        pt: "pt-PT",
        ru: "ru-RU",
        ja: "ja-JP",
        ko: "ko-KR",
        zh: "zh-CN",
        tr: "tr-TR",
        nl: "nl-NL",
        pl: "pl-PL",
        vi: "vi-VN",
        th: "th-TH"
    };

    const speech =
        new SpeechSynthesisUtterance(text);

    speech.lang =
        locales[language] || "en-US";

    speechSynthesis.cancel();
    speechSynthesis.speak(speech);
}

document.getElementById("downloadBtn").addEventListener(
    "click",
    () => {
        if (
            translatedText.classList.contains("empty")
        ) {
            showToast("Nothing to download.");
            return;
        }

        const content =
            `LinguaFlow Translation\n\n` +
            `Original:\n${sourceText.value}\n\n` +
            `Translation:\n${translatedText.textContent}`;

        const blob = new Blob(
            [content],
            { type: "text/plain;charset=utf-8" }
        );

        const url =
            URL.createObjectURL(blob);

        const link =
            document.createElement("a");

        link.href = url;
        link.download =
            "linguaflow-translation.txt";

        link.click();

        URL.revokeObjectURL(url);

        showToast("Translation downloaded.");
    }
);

document.getElementById("micBtn").addEventListener(
    "click",
    () => {
        const Recognition =
            window.SpeechRecognition ||
            window.webkitSpeechRecognition;

        if (!Recognition) {
            showToast(
                "Speech recognition is not supported."
            );
            return;
        }

        const recognition =
            new Recognition();

        recognition.lang = "en-US";
        recognition.interimResults = false;

        recognition.onstart = () => {
            showToast("Listening...");
        };

        recognition.onresult = event => {
            const result =
                event.results[0][0].transcript;

            sourceText.value =
                `${sourceText.value} ${result}`.trim();

            sourceCount.textContent =
                `${sourceText.value.length} / 5000`;
        };

        recognition.onerror = () => {
            showToast(
                "Microphone access failed."
            );
        };

        recognition.start();
    }
);

function saveHistory(
    source,
    result,
    from,
    to
) {
    const history =
        JSON.parse(
            localStorage.getItem(
                "linguaflow_history"
            ) || "[]"
        );

    history.unshift({
        source,
        result,
        from,
        to,
        date: new Date().toISOString()
    });

    localStorage.setItem(
        "linguaflow_history",
        JSON.stringify(
            history.slice(0, 30)
        )
    );
}

document.getElementById(
    "themeToggle"
).addEventListener(
    "click",
    () => {
        document.body.classList.toggle("dark");

        localStorage.setItem(
            "linguaflow_theme",
            document.body.classList.contains(
                "dark"
            )
                ? "dark"
                : "light"
        );
    }
);

document.getElementById(
    "historyToggle"
).addEventListener(
    "click",
    () => {
        document
            .getElementById("historyPanel")
            .classList.add("open");

        document
            .getElementById("overlay")
            .classList.add("active");
    }
);

document.getElementById(
    "closeHistory"
).addEventListener(
    "click",
    closeHistory
);

document.getElementById(
    "overlay"
).addEventListener(
    "click",
    closeHistory
);

function closeHistory() {
    document
        .getElementById("historyPanel")
        .classList.remove("open");

    document
        .getElementById("overlay")
        .classList.remove("active");
}

document.getElementById(
    "clearHistory"
).addEventListener(
    "click",
    () => {
        localStorage.removeItem(
            "linguaflow_history"
        );

        document.getElementById(
            "historyList"
        ).innerHTML = `
            <div class="history-empty">
                <div>◷</div>
                <h4>No translations yet</h4>
                <p>Your recent translations will appear here.</p>
            </div>
        `;

        document.getElementById(
            "historyCount"
        ).textContent = "0 translations";

        showToast("History cleared.");
    }
);

function showToast(message) {
    toast.textContent = message;
    toast.classList.add("show");

    clearTimeout(window.toastTimer);

    window.toastTimer =
        setTimeout(() => {
            toast.classList.remove("show");
        }, 2500);
}