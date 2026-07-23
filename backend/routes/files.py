import json
import shutil
from pathlib import Path
from typing import List, Optional

from fastapi import APIRouter, File, Form, HTTPException, UploadFile
from fastapi.responses import FileResponse

from services.excel_service import (
    PROCESSED_DIR,
    UPLOADS_DIR,
    build_zip,
    process_excel_file,
    read_template_columns,
)

router = APIRouter()

# In-memory store for template path (single-user scenario)
_state: dict = {"template_path": None, "template_columns": []}


@router.post("/upload-template")
async def upload_template(file: UploadFile = File(...)):
    """Upload and store the template Excel file."""
    if not file.filename.endswith(".xlsx"):
        raise HTTPException(status_code=400, detail="Only .xlsx files are supported.")

    dest = UPLOADS_DIR / "template.xlsx"
    with dest.open("wb") as f:
        shutil.copyfileobj(file.file, f)

    columns = read_template_columns(str(dest))
    _state["template_path"] = str(dest)
    _state["template_columns"] = columns

    return {"filename": file.filename, "columns": columns}


@router.post("/process-files")
async def process_files(
    files: List[UploadFile] = File(...),
    mappings: Optional[str] = Form(default="{}"),
    remove_extra_columns: Optional[bool] = Form(default=True),
):
    """
    Upload Excel files and process them using the stored template and column mappings.
    mappings: JSON string of {old_name: new_name} pairs.
    """
    if not _state["template_path"]:
        raise HTTPException(status_code=400, detail="No template uploaded. Please upload a template first.")

    template_columns: List[str] = _state["template_columns"]

    try:
        column_mappings: dict = json.loads(mappings)
    except json.JSONDecodeError:
        raise HTTPException(status_code=400, detail="Invalid mappings JSON.")

    # Clear previous processed files
    for f in PROCESSED_DIR.glob("*.xlsx"):
        f.unlink(missing_ok=True)
    zip_file = PROCESSED_DIR / "all_processed.zip"
    if zip_file.exists():
        zip_file.unlink()

    results = []
    errors = []

    for upload in files:
        if not upload.filename.endswith(".xlsx"):
            errors.append({"filename": upload.filename, "error": "Not an .xlsx file, skipped."})
            continue

        temp_path = UPLOADS_DIR / upload.filename
        with temp_path.open("wb") as f:
            shutil.copyfileobj(upload.file, f)

        try:
            output_filename = process_excel_file(
                str(temp_path),
                template_columns,
                column_mappings,
                remove_extra_columns,
            )
            results.append({"original": upload.filename, "processed": output_filename})
        except Exception as e:
            errors.append({"filename": upload.filename, "error": str(e)})

    # Build ZIP if any files processed
    zip_filename = None
    if results:
        processed_names = [r["processed"] for r in results]
        build_zip(processed_names)
        zip_filename = "all_processed.zip"

    return {
        "processed": results,
        "errors": errors,
        "zip_available": zip_filename is not None,
    }


@router.get("/download/{filename}")
def download_file(filename: str):
    """Download a single processed file."""
    # Prevent path traversal
    safe_name = Path(filename).name
    file_path = PROCESSED_DIR / safe_name
    if not file_path.exists():
        raise HTTPException(status_code=404, detail="File not found.")
    return FileResponse(
        path=str(file_path),
        filename=safe_name,
        media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    )


@router.get("/download-zip")
def download_zip():
    """Download ZIP of all processed files."""
    zip_path = PROCESSED_DIR / "all_processed.zip"
    if not zip_path.exists():
        raise HTTPException(status_code=404, detail="No ZIP available. Process files first.")
    return FileResponse(
        path=str(zip_path),
        filename="all_processed.zip",
        media_type="application/zip",
    )


@router.get("/template-columns")
def get_template_columns():
    """Return currently loaded template columns."""
    return {"columns": _state["template_columns"]}
