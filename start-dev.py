#!/usr/bin/env python3
"""
Climate Curious Development Environment Starter
Clean terminal output for both backend and frontend servers
"""

import subprocess
import sys
import os
import threading
import time
import signal
from pathlib import Path

class Colors:
    """ANSI color codes for terminal output"""
    GREEN = '\033[92m'
    BLUE = '\033[94m'
    YELLOW = '\033[93m'
    RED = '\033[91m'
    MAGENTA = '\033[95m'
    CYAN = '\033[96m'
    WHITE = '\033[97m'
    BOLD = '\033[1m'
    END = '\033[0m'

class DevServer:
    """Development server manager"""
    
    def __init__(self):
        self.backend_process = None
        self.frontend_process = None
        self.backend_ready = False
        self.frontend_ready = False
        self.running = True
        
        # Setup signal handlers
        signal.signal(signal.SIGINT, self.signal_handler)
        signal.signal(signal.SIGTERM, self.signal_handler)
    
    def signal_handler(self, signum, frame):
        """Handle Ctrl+C gracefully"""
        print(f"\n{Colors.YELLOW}Shutting down development servers...{Colors.END}")
        self.stop_servers()
        sys.exit(0)
    
    def print_header(self):
        """Print startup header"""
        print(f"{Colors.BOLD}{Colors.CYAN}Starting Climate Curious Development Environment{Colors.END}\n")
    
    def print_ready_message(self):
        """Print when both servers are ready"""
        if self.backend_ready and self.frontend_ready:
            print(f"{Colors.GREEN}Development environment is ready!{Colors.END}")
            print(f"{Colors.WHITE}   Press Ctrl+C to stop both servers{Colors.END}\n")
    
    def start_backend(self):
        """Start the FastAPI backend server"""
        try:
            # Determine Python executable
            project_root = Path(__file__).parent
            backend_dir = project_root / "backend" / "app"
            
            # Platform-specific venv Python path
            if sys.platform == "win32":
                venv_python = project_root / "backend" / "venv" / "Scripts" / "python.exe"
            else:
                venv_python = project_root / "backend" / "venv" / "bin" / "python"
            
            # Use system Python if venv doesn't exist
            if not venv_python.exists():
                venv_python = sys.executable
                print(f"{Colors.YELLOW}Using system Python (venv not found){Colors.END}")
            
            print(f"{Colors.BLUE}Backend Python: {venv_python}{Colors.END}")
            
            # Start uvicorn
            self.backend_process = subprocess.Popen(
                [str(venv_python), "-m", "uvicorn", "main:app", "--reload", "--host", "0.0.0.0", "--port", "8000"],
                cwd=str(backend_dir),
                stdout=subprocess.PIPE,
                stderr=subprocess.STDOUT,
                universal_newlines=True,
                bufsize=1
            )
            # Monitor backend output
            if self.backend_process and self.backend_process.stdout:
                for line in iter(self.backend_process.stdout.readline, ''):
                    if "Uvicorn running on" in line:
                        self.backend_ready = True
                        print(f"{Colors.GREEN}Backend: http://localhost:8000{Colors.END}")
                        self.print_ready_message()
                    elif not self.running:
                        break
                    
        except FileNotFoundError:
            print(f"{Colors.RED}Backend failed to start: Python not found{Colors.END}")
            print(f"{Colors.YELLOW}   Make sure Python virtual environment is set up in backend/venv/{Colors.END}")
        except Exception as e:
            print(f"{Colors.RED}Backend failed to start: {e}{Colors.END}")
    
    def start_frontend(self):
        """Start the Vite frontend server"""
        try:
            project_root = Path(__file__).parent
            frontend_dir = project_root / "frontend"
            
            npm_cmd = "npm.cmd" if sys.platform == "win32" else "npm"
            print(f"{Colors.MAGENTA}Frontend npm: {npm_cmd} run dev{Colors.END}")
            
            # Determine npm command for platform
            npm_cmd = "npm.cmd" if sys.platform == "win32" else "npm"
            
            # Start npm dev server
            self.frontend_process = subprocess.Popen(
                [npm_cmd, "run", "dev"],
                cwd=str(frontend_dir),
                stdout=subprocess.PIPE,
                stderr=subprocess.STDOUT,
                universal_newlines=True,
                bufsize=1
            )
            
            # Monitor frontend output
            if self.frontend_process and self.frontend_process.stdout:
                for line in iter(self.frontend_process.stdout.readline, ''):
                    if "Local:" in line and "http://" in line:
                        self.frontend_ready = True
                        # Extract URL from line
                        url_start = line.find("http://")
                        if url_start != -1:
                            url_end = line.find(" ", url_start)
                            url = line[url_start:url_end] if url_end != -1 else line[url_start:].strip()
                            print(f"{Colors.GREEN}Frontend: {url}{Colors.END}\n")
                            self.print_ready_message()
                    elif not self.running:
                        break
                    
        except FileNotFoundError:
            print(f"{Colors.RED}Frontend failed to start: npm not found{Colors.END}")
            print(f"{Colors.YELLOW}   Make sure Node.js and npm are installed{Colors.END}")
        except Exception as e:
            print(f"{Colors.RED}Frontend failed to start: {e}{Colors.END}")
    
    def stop_servers(self):
        """Stop both servers gracefully"""
        self.running = False
        
        if self.backend_process:
            self.backend_process.terminate()
            try:
                self.backend_process.wait(timeout=5)
            except subprocess.TimeoutExpired:
                self.backend_process.kill()
        
        if self.frontend_process:
            self.frontend_process.terminate()
            try:
                self.frontend_process.wait(timeout=5)
            except subprocess.TimeoutExpired:
                self.frontend_process.kill()
    
    def run(self):
        """Start both servers and monitor them"""
        self.print_header()
        
        # Start backend in a separate thread
        backend_thread = threading.Thread(target=self.start_backend, daemon=True)
        backend_thread.start()
        
        # Start frontend in a separate thread
        frontend_thread = threading.Thread(target=self.start_frontend, daemon=True)
        frontend_thread.start()
        
        # Keep main thread alive
        try:
            while self.running:
                time.sleep(1)
        except KeyboardInterrupt:
            self.signal_handler(signal.SIGINT, None)

if __name__ == "__main__":
    server = DevServer()
    server.run()
