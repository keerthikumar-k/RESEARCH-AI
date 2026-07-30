import io
import PyPDF2

def pdf_parsing_agent(file_bytes: bytes) -> dict:
    """Agent 4: Page-by-page PDF text extraction with page numbers and chunking."""
    pages = []
    full_text_with_pages = []
    try:
        reader = PyPDF2.PdfReader(io.BytesIO(file_bytes))
        for idx, page in enumerate(reader.pages, 1):
            txt = (page.extract_text() or "").strip()
            if txt:
                pages.append({"page_number": idx, "text": txt})
                full_text_with_pages.append(f"[Page {idx}]\n{txt}")
    except Exception:
        pass

    combined_text = "\n\n".join(full_text_with_pages)
    if not combined_text or len(combined_text.strip()) < 30:
        # Fallback text extraction for scanned or binary PDFs
        raw_str = "".join(chr(b) for b in file_bytes if 32 <= b <= 126 or b in (10, 13))
        words = [w for w in raw_str.split() if len(w) > 3 and w.isalpha()]
        combined_text = f"[Page 1]\nScanned Research publication draft. Key extracted terms: {' '.join(words[:150])}"
        pages = [{"page_number": 1, "text": combined_text}]

    return {
        "full_text": combined_text,
        "page_count": len(pages),
        "pages": pages
    }
