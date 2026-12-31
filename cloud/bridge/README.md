# N.O.V.A. Bridge

Serviço local experimental que permite à interface Morvax Cloud solicitar ações limitadas no computador do usuário.

## Executar no Linux
```bash
python3 nova-bridge.py
```
O serviço escuta somente em 127.0.0.1:8765. Abra o Morvax Cloud no navegador e clique em **Conectar**.

## Ações disponíveis
- `abrir navegador` (Chromium)
- `abrir arquivos` (Dolphin)
- `abrir terminal` (Konsole)
- `informações do pc`

Os programas precisam estar instalados. O Bridge não executa comandos de shell arbitrários, não lê arquivos privados e não concede acesso remoto irrestrito. A lista de programas permitidos fica no código.

## Limitação importante
O site publicado no GitHub Pages é apenas a interface. Para controlar o computador remotamente através da nuvem, ainda será necessário desenvolver uma conexão de saída autenticada entre o Bridge e um servidor Morvax Cloud, com pareamento, criptografia, permissões por ação e confirmação do usuário. Não exponha a porta local na internet.
