# Backend Setup Instructions

## Python Environment Configuration

This project uses a **Python virtual environment** to manage dependencies. The virtual environment is located at:

```
backend/backend/venv/
```

## For IDE Users (VS Code/Cursor)

The IDE is configured to automatically use the virtual environment. The settings are in `.vscode/settings.json`:

- **Python Interpreter**: `${workspaceFolder}\backend\backend\venv\Scripts\python.exe`
- **Auto-activation**: Enabled

### Resolving Import Errors

If you see "could not resolve import" errors for FastAPI or other packages:

1. **Restart the IDE** - This ensures the new Python interpreter is loaded
2. **Reload the Python language server**:
   - Press `Ctrl+Shift+P` (or `Cmd+Shift+P` on Mac)
   - Type "Python: Restart Language Server" and select it
3. **Select the correct interpreter manually**:
   - Press `Ctrl+Shift+P` (or `Cmd+Shift+P` on Mac)
   - Type "Python: Select Interpreter"
   - Choose: `.\backend\backend\venv\Scripts\python.exe`

## Manual Activation

If you need to activate the virtual environment manually in a terminal:

### Windows (PowerShell):
```powershell
.\backend\backend\venv\Scripts\Activate.ps1
```

### Windows (Command Prompt):
```cmd
.\backend\backend\venv\Scripts\activate.bat
```

### Linux/Mac:
```bash
source backend/backend/venv/bin/activate
```

## Installing Dependencies

Dependencies are already installed in the virtual environment. If you need to reinstall:

```bash
pip install -r backend/app/requirements.txt
```

## Python Version

This project requires **Python 3.13** or higher. The dependencies have been updated for Python 3.13 compatibility.

## Running the Backend Server

From the project root:

```bash
# Activate virtual environment first (see above)
cd backend/app
python main.py
```

Or using uvicorn directly:

```bash
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

## Verifying Installation

Test that FastAPI is properly installed:

```bash
# From project root
.\backend\backend\venv\Scripts\python.exe -c "import fastapi; print('FastAPI:', fastapi.__version__)"
```

Expected output:
```
FastAPI: 0.115.6
```

