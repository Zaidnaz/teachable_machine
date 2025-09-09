import os
import google.generativeai as genai
from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from dotenv import load_dotenv
import PyPDF2
import io

# Load environment variables from .env file in the root directory
load_dotenv()
api_key = os.getenv("GOOGLE_API_KEY")
if not api_key:
    raise ValueError("API key not found. Please set GOOGLE_API_KEY in your .env file.")
genai.configure(api_key=api_key)

app = FastAPI()

# --- Helper Function to Extract Text from PDF ---
def extract_text_from_pdf(file_bytes: bytes) -> str:
    try:
        pdf_reader = PyPDF2.PdfReader(io.BytesIO(file_bytes))
        text = "".join(page.extract_text() or "" for page in pdf_reader.pages)
        return text
    except Exception as e:
        print(f"Error reading PDF: {e}")
        return ""

# --- API Endpoints ---
@app.post("/chat")
async def chat_with_pdf(file: UploadFile = File(...), question: str = Form(...)):
    if not file.filename.lower().endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Please upload a valid PDF file.")
    
    contents = await file.read()
    pdf_text = extract_text_from_pdf(contents)

    if not pdf_text.strip():
        raise HTTPException(status_code=400, detail="Could not extract text from the PDF.")

    prompt = f"""
    Based ONLY on the content of the following document, please provide a detailed and comprehensive answer to the user's question.
    If the answer is not found in the document, state that clearly. Do not use any external knowledge. Format your response using markdown.

    --- Document Content ---
    {pdf_text}
    --- End of Document ---

    User's Question: {question}
    """

    try:
        model = genai.GenerativeModel('gemini-1.5-flash')
        response = model.generate_content(prompt)
        return {"answer": response.text}
    except Exception as e:
        print(f"Gemini API error: {e}")
        raise HTTPException(status_code=500, detail="Failed to get a response from the AI model.")

# --- Serve Frontend Files ---
# Mount the frontend directory to serve static files (CSS, JS)
app.mount("/static", StaticFiles(directory="frontend"), name="static")

@app.get("/")
async def read_index():
    """Serves the main index.html file."""
    return FileResponse('frontend/index.html')