#!/usr/bin/env python3
"""N.O.V.A. local bridge. Only fixed, allowlisted desktop actions are supported."""
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import json
import platform
import shutil
import subprocess

HOST, PORT = "127.0.0.1", 8765
ALLOWED_ORIGINS = {
    "http://127.0.0.1:8766",
    "https://jaguat385-create.github.io",
}
ALLOWED_APPS = {
    "navegador": "chromium",
    "arquivos": "dolphin",
    "terminal": "konsole",
    "configurações": "systemsettings",
    "jogos": "steam",
    "morvax boost": "morvax-boost",
}

class Handler(BaseHTTPRequestHandler):
    def send_json(self, code, data):
        body = json.dumps(data, ensure_ascii=False).encode("utf-8")
        origin = self.headers.get("Origin")
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        if origin in ALLOWED_ORIGINS:
            self.send_header("Access-Control-Allow-Origin", origin)
            self.send_header("Vary", "Origin")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_OPTIONS(self):
        if self.headers.get("Origin") not in ALLOWED_ORIGINS:
            self.send_json(403, {"message": "Origem não autorizada."})
            return
        self.send_json(200, {"ok": True})

    def do_GET(self):
        if self.path == "/health":
            self.send_json(200, {
                "status": "ok",
                "name": "N.O.V.A. Bridge",
                "platform": platform.system(),
            })
        elif self.path == "/api/info":
            self.send_json(200, {
                "system": platform.system(),
                "release": platform.release(),
                "machine": platform.machine(),
            })
        else:
            self.send_json(404, {"message": "Rota não encontrada."})

    def do_POST(self):
        if self.headers.get("Origin") not in ALLOWED_ORIGINS:
            self.send_json(403, {"message": "Origem não autorizada."})
            return
        if self.path != "/api/command":
            self.send_json(404, {"message": "Rota não encontrada."})
            return
        try:
            size = min(int(self.headers.get("Content-Length", "0")), 4096)
            data = json.loads(self.rfile.read(size))
        except (ValueError, json.JSONDecodeError):
            self.send_json(400, {"message": "Pedido inválido."})
            return

        command = str(data.get("command", "")).strip().lower()
        if command.startswith("abrir "):
            target = command[6:].strip()
            app = ALLOWED_APPS.get(target)
            if not app:
                self.send_json(403, {
                    "message": "Aplicativo não permitido. Nenhum comando foi executado."
                })
                return
            executable = shutil.which(app)
            if not executable:
                self.send_json(404, {
                    "message": "Aplicativo não instalado: " + app
                })
                return
            subprocess.Popen(
                [executable],
                stdout=subprocess.DEVNULL,
                stderr=subprocess.DEVNULL,
                start_new_session=True,
            )
            self.send_json(200, {"message": "Abrindo " + target + "."})
        elif command in ("informações do pc", "info do pc", "status do pc"):
            self.send_json(200, {
                "message": "Sistema: " + platform.system() + " " + platform.release()
                           + "\nArquitetura: " + platform.machine()
            })
        else:
            self.send_json(200, {
                "message": "Ainda não há uma ação configurada para esse pedido. "
                           "Posso abrir navegador, arquivos, terminal, configurações, "
                           "jogos e Morvax Boost."
            })

    def log_message(self, *_args):
        pass

if __name__ == "__main__":
    ThreadingHTTPServer((HOST, PORT), Handler).serve_forever()
