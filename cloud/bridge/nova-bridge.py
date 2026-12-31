#!/usr/bin/env python3
"""N.O.V.A. Bridge — local, allowlisted command service for Morvax I."""
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import json, os, platform, shutil, subprocess
HOST, PORT = "127.0.0.1", 8765
ALLOWED = {
 "navegador": ["chromium"], "browser": ["chromium"],
 "arquivos": ["dolphin"], "files": ["dolphin"],
 "terminal": ["konsole"], "configurações": ["systemsettings"],
}
class Handler(BaseHTTPRequestHandler):
 def send_json(self, code, data):
  body=json.dumps(data,ensure_ascii=False).encode()
  self.send_response(code); self.send_header("Content-Type","application/json; charset=utf-8")
  self.send_header("Access-Control-Allow-Origin","*"); self.send_header("Access-Control-Allow-Methods","GET, POST, OPTIONS")
  self.send_header("Access-Control-Allow-Headers","Content-Type"); self.send_header("Content-Length",str(len(body))); self.end_headers(); self.wfile.write(body)
 def do_OPTIONS(self): self.send_json(200,{"ok":True})
 def do_GET(self):
  if self.path=="/health": self.send_json(200,{"status":"ok","name":"N.O.V.A. Bridge","platform":platform.system()})
  elif self.path=="/api/info": self.send_json(200,{"system":platform.system(),"release":platform.release(),"machine":platform.machine()})
  else: self.send_json(404,{"message":"Rota não encontrada."})
 def do_POST(self):
  if self.path!="/api/command": self.send_json(404,{"message":"Rota não encontrada."}); return
  try: data=json.loads(self.rfile.read(int(self.headers.get("Content-Length","0"))))
  except Exception: self.send_json(400,{"message":"Pedido inválido."}); return
  command=str(data.get("command","")).strip().lower()
  if command.startswith("abrir "):
   target=command[6:].strip(); app=ALLOWED.get(target)
   if not app: self.send_json(403,{"message":"Esse aplicativo não está na lista permitida. Nenhum comando foi executado."}); return
   executable=shutil.which(app[0])
   if not executable: self.send_json(404,{"message":"Aplicativo não encontrado neste computador: "+app[0]})
   else:
    subprocess.Popen([executable],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL,start_new_session=True)
    self.send_json(200,{"message":"Abrindo "+target+"."})
  elif command in ("informações do pc","info do pc","status do pc"):
   self.send_json(200,{"message":"Sistema: "+platform.system()+" "+platform.release()+"\nArquitetura: "+platform.machine()})
  else: self.send_json(200,{"message":"Ainda não tenho uma ação segura configurada para esse comando. Posso abrir navegador, arquivos ou terminal quando estiverem instalados, e consultar informações básicas."})
 def log_message(self,*args): pass
if __name__=="__main__":
 print("N.O.V.A. Bridge ativo em http://127.0.0.1:8765")
 ThreadingHTTPServer((HOST,PORT),Handler).serve_forever()
