# Morvax Cloud

Morvax Cloud é a interface remota complementar do sistema operacional Morvax I. Ela não substitui o sistema operacional PC: oferece um painel web para acessar um servidor de jogos pelo navegador.

## Estado atual

- O painel responsivo está em cloud/web.
- O editor de controles Android/PC permite adicionar, arrastar, selecionar, remover e salvar layouts neste navegador.
- A interface testa uma API externa por GET /health.
- Se um runtime compatível estiver conectado, o painel solicita uma sessão por POST /api/v1/sessions.
- Ainda não existe servidor de execução de jogos neste repositório. Portanto, o painel sozinho não executa nem transmite jogos.

## Arquitetura planejada

1. Morvax Cloud Web: interface publicada como site estático.
2. Morvax Runtime API: serviço em um servidor próprio com CPU/GPU adequadas.
3. PC Runtime: sessões Linux/Windows compatíveis, por exemplo Linux com Wine/Proton, conforme drivers, jogos e licenças.
4. Android Runtime: ambiente Android virtualizado/emulado em hardware e hipervisor compatíveis.
5. Streaming: vídeo/áudio interativos de baixa latência, preferencialmente via WebRTC.
6. Smart Controls: catálogo de ações por jogo, detecção assistida e editor manual.

O GitHub armazena o código e pode publicar a interface. GitHub Pages e GitHub Actions não são servidores persistentes de jogos e não oferecem, por si, GPU, Android Runtime ou streaming de jogos.

## API esperada pelo painel

### GET /health

Resposta de sucesso:

    {
      "status": "ok",
      "name": "Morvax Runtime",
      "capabilities": ["android", "pc"]
    }

A API deve permitir CORS para a origem HTTPS do painel.

### POST /api/v1/sessions

Corpo enviado pelo painel:

    {
      "platform": "android",
      "gameId": "android-catalog",
      "controlProfile": []
    }

Resposta esperada:

    {
      "sessionId": "id-da-sessao",
      "playerUrl": "https://servidor.example/player/id-da-sessao"
    }

A URL do player deve abrir uma página de streaming segura, com autenticação e transporte de comandos. O servidor deve validar jogos, permissões e recursos antes de criar uma sessão.

## Segurança antes de uso público

- Usar HTTPS e autenticação por usuário.
- Emitir tokens curtos e limitados por sessão; nunca colocar chaves privadas no JavaScript público.
- Validar origem CORS e limitar frequência/tamanho de requisições.
- Isolar cada sessão e impedir acesso de um jogador aos arquivos/processos de outro.
- Restringir jogos e arquivos a fontes autorizadas e licenças aplicáveis.
- Encerrar sessões ociosas e impor limites de CPU, RAM, GPU e armazenamento.

## Publicação da interface

O workflow deploy-cloud.yml publica cloud/web no GitHub Pages. No repositório, abra Settings → Pages e selecione GitHub Actions como fonte de publicação. Depois, execute o workflow ou envie uma alteração na pasta cloud/web.

A publicação do painel não implanta o Morvax Runtime. Para jogar de verdade, conecte uma API em servidor externo seguindo o contrato acima.
