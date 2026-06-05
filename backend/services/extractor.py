def extract_text(file_path: str, file_type: str) -> str:
    """Extract text content from PDF, CSV, Excel, or TXT files."""
    if file_type == "txt":
        return _extract_txt(file_path)
    elif file_type == "csv":
        return _extract_csv(file_path)
    elif file_type in ("xlsx", "xls"):
        return _extract_excel(file_path)
    elif file_type == "pdf":
        return _extract_pdf(file_path)
    raise ValueError(f"Unsupported file type: {file_type}")


def _extract_txt(path: str) -> str:
    with open(path, "r", encoding="utf-8", errors="replace") as f:
        return f.read()


def _extract_csv(path: str) -> str:
    import pandas as pd
    df = pd.read_csv(path, dtype=str).fillna("")
    lines = [
        f"CSV file — {len(df)} rows × {len(df.columns)} columns",
        f"Columns: {', '.join(df.columns.tolist())}",
        "",
        df.to_string(index=False),
    ]
    return "\n".join(lines)


def _extract_excel(path: str) -> str:
    import pandas as pd
    xl = pd.ExcelFile(path)
    sections = []
    for sheet_name in xl.sheet_names:
        df = xl.parse(sheet_name, dtype=str).fillna("")
        sections.append(
            f"=== Sheet: {sheet_name} ===\n"
            f"Rows: {len(df)}  Columns: {len(df.columns)}\n"
            f"Column headers: {', '.join(df.columns.tolist())}\n\n"
            + df.to_string(index=False)
        )
    return "\n\n".join(sections)


def _extract_pdf(path: str) -> str:
    try:
        import pdfplumber
        with pdfplumber.open(path) as pdf:
            pages = []
            for i, page in enumerate(pdf.pages, 1):
                text = page.extract_text() or ""
                if text.strip():
                    pages.append(f"--- Page {i} ---\n{text}")
            return "\n\n".join(pages)
    except Exception:
        import PyPDF2
        with open(path, "rb") as f:
            reader = PyPDF2.PdfReader(f)
            pages = []
            for i, page in enumerate(reader.pages, 1):
                text = page.extract_text() or ""
                if text.strip():
                    pages.append(f"--- Page {i} ---\n{text}")
            return "\n\n".join(pages)
