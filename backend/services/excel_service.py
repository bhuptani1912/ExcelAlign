import os
import zipfile
import pandas as pd
from pathlib import Path
from typing import Dict, List

UPLOADS_DIR = Path(__file__).parent.parent / "uploads"
PROCESSED_DIR = Path(__file__).parent.parent / "processed"

UPLOADS_DIR.mkdir(exist_ok=True)
PROCESSED_DIR.mkdir(exist_ok=True)


def read_template_columns(template_path: str) -> List[str]:
    """Read column names from template Excel file."""
    df = pd.read_excel(template_path, nrows=0)
    return list(df.columns)


def process_excel_file(
    file_path: str,
    template_columns: List[str],
    column_mappings: Dict[str, str],
    remove_extra_columns: bool = True,
) -> str:
    """
    Process a single Excel file:
    1. Read file
    2. Apply column rename mappings
    3. Add missing columns (blank)
    4. Reorder to match template
    5. Optionally remove columns not in template
    6. Save processed file
    Returns the output filename.
    """
    df = pd.read_excel(file_path)

    # Step 2: Apply rename mappings
    rename_map = {k: v for k, v in column_mappings.items() if k in df.columns}
    if rename_map:
        df = df.rename(columns=rename_map)

    # Step 3: Add missing template columns with blank values
    for col in template_columns:
        if col not in df.columns:
            df[col] = ""

    # Step 4 & 5: Select and reorder columns to match template (removes extras)
    if remove_extra_columns:
        df = df[template_columns]
    else:
        extra_cols = [c for c in df.columns if c not in template_columns]
        df = df[template_columns + extra_cols]

    # Step 6: Save processed file
    original_name = Path(file_path).stem
    output_filename = f"{original_name}_standardized.xlsx"
    output_path = PROCESSED_DIR / output_filename
    df.to_excel(output_path, index=False)

    return output_filename


def build_zip(filenames: List[str]) -> str:
    """Bundle processed files into a ZIP archive."""
    zip_path = PROCESSED_DIR / "all_processed.zip"
    with zipfile.ZipFile(zip_path, "w", zipfile.ZIP_DEFLATED) as zf:
        for name in filenames:
            file_path = PROCESSED_DIR / name
            if file_path.exists():
                zf.write(file_path, arcname=name)
    return str(zip_path)
