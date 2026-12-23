const isSeparateLocalOrigin =
    window.location.protocol === "file:" ||
    ((window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1") &&
        window.location.port !== "8000");

const API_BASE = isSeparateLocalOrigin ? "http://localhost:8000" : "";

const targetButtons = document.querySelectorAll(".target-btn");
const inputTextEl = document.getElementById("inputText");
const outputTextEl = document.getElementById("outputText");
const convertBtn = document.getElementById("convertBtn");
const convertBtnLabel = convertBtn.querySelector(".btn-label");
const copyBtn = document.getElementById("copyBtn");
const statusMsgEl = document.getElementById("statusMsg");

function setStatus(message, isError = false) {
    statusMsgEl.textContent = message;
    statusMsgEl.classList.toggle("is-error", isError);
}

function setLoading(isLoading) {
    convertBtn.disabled = isLoading;
    convertBtn.classList.toggle("is-loading", isLoading);
    convertBtnLabel.textContent = isLoading ? "변환 중..." : "변환하기";
    if (isLoading) {
        setStatus("AI가 말투를 변환하고 있습니다...");
    }
}

targetButtons.forEach((button) => {
    button.addEventListener("click", () => {
        targetButtons.forEach((btn) => btn.classList.remove("active"));
        button.classList.add("active");
    });
});

async function convertTone() {
    const text = inputTextEl.value.trim();
    const activeTarget = document.querySelector(".target-btn.active")?.dataset.target;

    if (!text) {
        setStatus("변환할 내용을 입력해주세요.", true);
        inputTextEl.focus();
        return;
    }

    if (!activeTarget) {
        setStatus("수신 대상을 선택해주세요.", true);
        return;
    }

    setLoading(true);
    copyBtn.disabled = true;

    try {
        const response = await fetch(`${API_BASE}/api/convert`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ text, target_audience: activeTarget }),
        });

        const data = await response.json();

        if (!response.ok) {
            const detail = typeof data.detail === "string" ? data.detail : "요청 처리 중 오류가 발생했습니다.";
            throw new Error(detail);
        }

        outputTextEl.value = data.converted_text;
        copyBtn.disabled = !data.converted_text;
        setStatus("변환이 완료되었습니다.");
    } catch (error) {
        setStatus(error.message || "변환 중 오류가 발생했습니다. 잠시 후 다시 시도해주세요.", true);
    } finally {
        setLoading(false);
    }
}

async function copyResult() {
    const text = outputTextEl.value;
    if (!text) {
        return;
    }

    try {
        await navigator.clipboard.writeText(text);
        const originalText = copyBtn.textContent;
        copyBtn.textContent = "복사됨";
        setTimeout(() => {
            copyBtn.textContent = originalText;
        }, 1500);
    } catch {
        setStatus("클립보드 복사에 실패했습니다. 직접 선택하여 복사해주세요.", true);
    }
}

convertBtn.addEventListener("click", convertTone);
copyBtn.addEventListener("click", copyResult);
