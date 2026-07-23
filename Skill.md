Build a full-stack web application for Excel Column Standardization using React (Infineon DDS Components) for the frontend and Python FastAPI for the backend.

APPLICATION GOAL
The application should allow users to upload a template Excel file and multiple Excel files. The uploaded Excel files should be standardized so that their column names and column order exactly match the template file.

FEATURES

1. COLUMN MAPPING SECTION
- Allow users to dynamically add and remove column mappings.
- Each mapping should have:
  - Old Column Name
  - New Column Name

Example:
Emp ID -> Employee ID
Dept -> Department
Mail ID -> Email

2. TEMPLATE FILE UPLOAD
- Allow uploading a single Excel template file (.xlsx).
- Read the template columns.
- Use these columns as the final standard column names and column order.

Example Template Columns:
Employee ID
Name
Department
Salary
Email

3. EXCEL FILE UPLOAD
- Allow uploading multiple Excel files.
- Support .xlsx files.
- Display uploaded file names.

4. PROCESSING LOGIC
For each uploaded Excel file:

Step 1:
Read the Excel file using Pandas.

Step 2:
Apply user-defined column rename mappings.

Step 3:
Add any missing columns that exist in the template but not in the uploaded file.
Missing columns should be added with blank values.

Step 4:
Reorder columns to exactly match the template column order.

Step 5:
Optionally remove columns that are not present in the template.

Step 6:
Generate a new standardized Excel file.

Example:

Input:
Dept | Email | Salary | Name | Employee_ID

User Mapping:
Employee_ID -> Employee ID
Dept -> Department

Output:
Employee ID | Name | Department | Salary | Email

Important:
The entire column data must move with its column when reordered.

5. RESULTS SECTION
After processing:
- Show a list of processed files.
- Provide a Download button for each file.

Additionally:
- Generate a ZIP containing all processed files.
- Provide a Download All ZIP button.

TECHNICAL REQUIREMENTS

FRONTEND
- React
- TypeScript
- Infineon DDS Components
- Axios
- Responsive UI

BACKEND
- FastAPI
- Pandas
- OpenPyXL
- ZipFile module for ZIP generation

API ENDPOINTS

POST /upload-template
- Upload template Excel file

POST /process-files
- Upload Excel files and mappings
- Process all files

GET /download/{filename}
- Download processed file

GET /download-zip
- Download ZIP containing all processed files

FOLDER STRUCTURE

project/
├── frontend/
│   ├── src/
│   ├── components/
│   ├── services/
│   └── pages/
│
├── backend/
│   ├── main.py
│   ├── routes/
│   ├── services/
│   ├── uploads/
│   ├── processed/
│   └── utils/

BACKEND SERVICE REQUIREMENTS

Create an Excel processing service that:
- Reads template columns.
- Renames columns based on mapping.
- Adds missing columns.
- Reorders columns according to template.
- Removes unwanted columns.
- Saves processed files.
- Generates ZIP file for bulk download.

UI REQUIREMENTS

Page Layout:
1. Template Upload Section
2. Column Mapping Section
3. Excel File Upload Section
4. Process Button
5. Processing Status
6. Download Results Section

Nice-to-have:
- Loading spinner while processing
- Success/error notifications
- Validation messages

DELIVERABLES

Generate:
1. Complete React frontend.
2. Complete FastAPI backend.
3. API integration using Axios.
4. Excel processing logic using Pandas/OpenPyXL.
5. ZIP download functionality.
6. Clear project structure.
7. Setup instructions for frontend and backend.

The application should be production-ready, cleanly structured, and easy to extend in the future with features like fuzzy column matching, saved mappings, drag-and-drop uploads, and validation reports.