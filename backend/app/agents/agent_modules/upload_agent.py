import io
import docx
from app.agents.agent_modules.pdf_parsing_agent import pdf_parsing_agent

def upload_agent(file_bytes: bytes | None, filename: str | None, raw_abstract: str | None) -> str:
    """Agent 2: Extract text from PDF, DOCX, TXT, or raw text input with fallback."""
    extracted = ""
    if file_bytes and filename:
        fn = filename.lower()
        try:
            if fn.endswith(".pdf"):
                parsed = pdf_parsing_agent(file_bytes)
                extracted = parsed.get("full_text", "")
            elif fn.endswith(".docx"):
                doc = docx.Document(io.BytesIO(file_bytes))
                extracted = "\n".join(p.text for p in doc.paragraphs)
            elif fn.endswith(".txt"):
                extracted = file_bytes.decode("utf-8", errors="ignore")
        except Exception:
            pass

        if not extracted or len(extracted.strip()) < 30:
            # Fallback text extraction for scanned or binary PDFs
            raw_str = "".join(chr(b) for b in file_bytes if 32 <= b <= 126 or b in (10, 13))
            words = [w for w in raw_str.split() if len(w) > 3 and w.isalpha()]
            extracted = f"[Page 1]\nResearch publication draft {filename}. Key terms: {' '.join(words[:100])}"

    if not extracted and raw_abstract:
        extracted = raw_abstract

    return extracted


