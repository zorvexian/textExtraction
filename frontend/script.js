const imageInput = document.getElementById("imageInput");
const browseBtn = document.getElementById("browseBtn");
const uploadBox = document.getElementById("uploadBox");

const previewContainer = document.getElementById("previewContainer");
const imagePreview = document.getElementById("imagePreview");

const extractBtn = document.getElementById("extractBtn");

const loading = document.getElementById("loading");
const resultContainer = document.getElementById("resultContainer");
const resultText = document.getElementById("resultText");

const copyBtn = document.getElementById("copyBtn");
const downloadBtn = document.getElementById("downloadBtn");

const errorMessage = document.getElementById("errorMessage");

let selectedFile = null;


// Open file browser
browseBtn.addEventListener("click", () => {
    imageInput.click();
});


// Handle image selection
imageInput.addEventListener("change", () => {

    const file = imageInput.files[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
        showError("Please select a valid image.");
        return;
    }

    selectedFile = file;

    const imageURL = URL.createObjectURL(file);

    imagePreview.src = imageURL;

    previewContainer.classList.remove("hidden");
    resultContainer.classList.add("hidden");

    errorMessage.classList.add("hidden");
});


// Drag and drop
uploadBox.addEventListener("dragover", (event) => {
    event.preventDefault();
    uploadBox.style.background = "#edf2ff";
});

uploadBox.addEventListener("dragleave", () => {
    uploadBox.style.background = "#fafbff";
});

uploadBox.addEventListener("drop", (event) => {

    event.preventDefault();

    uploadBox.style.background = "#fafbff";

    const file = event.dataTransfer.files[0];

    if (!file || !file.type.startsWith("image/")) {
        showError("Please drop a valid image.");
        return;
    }

    selectedFile = file;

    imageInput.files = event.dataTransfer.files;

    imagePreview.src = URL.createObjectURL(file);

    previewContainer.classList.remove("hidden");
    resultContainer.classList.add("hidden");

    errorMessage.classList.add("hidden");
});


// Extract text
extractBtn.addEventListener("click", async () => {

    if (!selectedFile) {
        showError("Please upload an image first.");
        return;
    }

    const formData = new FormData();

    formData.append("file", selectedFile);

    loading.classList.remove("hidden");
    resultContainer.classList.add("hidden");
    errorMessage.classList.add("hidden");

    extractBtn.disabled = true;

    try {

        const response = await fetch("/api/ocr", {
            method: "POST",
            body: formData
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.detail || "OCR processing failed.");
        }

        resultText.value = data.text || "No text detected.";

        resultContainer.classList.remove("hidden");

    } catch (error) {

        showError(error.message);

    } finally {

        loading.classList.add("hidden");
        extractBtn.disabled = false;

    }

});


// Copy extracted text
copyBtn.addEventListener("click", async () => {

    try {
        await navigator.clipboard.writeText(resultText.value);
        copyBtn.textContent = "Copied!";

        setTimeout(() => {
            copyBtn.textContent = "Copy Text";
        }, 1500);

    } catch {
        showError("Could not copy text.");
    }

});


// Download extracted text
downloadBtn.addEventListener("click", () => {

    const blob = new Blob(
        [resultText.value],
        { type: "text/plain;charset=utf-8" }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;
    link.download = "extracted_text.txt";

    link.click();

    URL.revokeObjectURL(url);

});


// Display errors
function showError(message) {

    errorMessage.textContent = message;
    errorMessage.classList.remove("hidden");

}
