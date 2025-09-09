# Chat With Your PDF 💬

An interactive web application that allows you to have a conversation with your PDF documents. It uses the large context window of the Google Gemini API to understand the document's content and answer your questions.

## ✨ Features

-   **Drag & Drop Upload:** Easily upload a PDF by dragging it onto the page.
-   **Conversational Interface:** An intuitive chat window to ask questions.
-   **Context-Aware AI:** The model's answers are based solely on the content of the uploaded PDF.
-   **Eye-Catching UI:** A beautiful, responsive interface with subtle animations and clear feedback.

## 🛠️ Tech Stack

-   **Backend:** FastAPI (Python)
-   **AI Model:** Google Gemini 1.5 Flash
-   **Frontend:** HTML, CSS, JavaScript

## 🚀 How to Run Locally

1.  **Clone/Download:** Get the project files onto your local machine.
2.  **Setup Environment:**
    -   Create a `.env` file in the project root and add your `GOOGLE_API_KEY=YOUR_KEY_HERE`.
    -   Create a Python virtual environment: `python -m venv venv`
    -   Activate it: `.\venv\Scripts\activate` (Windows) or `source venv/bin/activate` (macOS/Linux).
3.  **Install Dependencies:** From the root folder, run:
    ```bash
    pip install -r requirements.txt
    ```
4.  **Start the Server:** From the root folder, run:
    ```bash
    uvicorn backend.main:app --reload
    ```
5.  **View the App:** Open your browser and navigate to `http://127.0.0.1:8000`.