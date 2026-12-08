# DragonVision

DragonVision is a React + FastAPI application for visual dragon-fruit quality inspection. It uses YOLO11s to detect each fruit and classify it as fresh, immature, or defective.

## 1. Backend

```powershell
cd D:\Project_AI\ThanhLong_AI\backend
Set-ExecutionPolicy -Scope Process -ExecutionPolicy RemoteSigned
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn main:app --host 127.0.0.1 --port 8000 --reload
```

Open these URLs to verify the backend:

- API documentation: `http://127.0.0.1:8000/docs`
- Health check: `http://127.0.0.1:8000/health`

## 2. Frontend

Open a second PowerShell window:

```powershell
cd D:\Project_AI\ThanhLong_AI\frontend
npm install
npm run dev
```

Then open `http://127.0.0.1:5173`.

If the API is deployed at another address, create `frontend/.env.local`:

```env
VITE_API_BASE_URL=https://your-api.example.com
```

## Note

DragonVision is a visual screening aid only. Its predictions do not certify food safety or internal fruit quality.

## Graduation report draft

The editable report sources are stored in `docs/`. To regenerate the Word document:

```powershell
cd D:\Project_AI\ThanhLong_AI
.\backend\venv\Scripts\python.exe -m pip install -r .\tools\requirements-docs.txt
.\backend\venv\Scripts\python.exe .\tools\generate_report_docx.py
```

Open the generated `.docx` in Microsoft Word, press `Ctrl+A` and then `F9` to refresh the table of contents and page numbers after inserting screenshots.
