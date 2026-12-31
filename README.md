# Morvax I

Distribuição Linux gamer experimental baseada em Arch Linux. O objetivo é criar uma experiência própria para jogos Linux e compatibilidade com jogos Windows via Wine/Proton.

> **Estado:** protótipo inicial; não é um sistema pronto para uso diário.

## Recursos planejados
- Arch Linux + Archiso para gerar ISO x86_64.
- KDE Plasma e SDDM.
- Steam, Wine, Winetricks, GameMode, MangoHud e Gamescope.
- Morvax Boost com perfis de energia seguros.
- Atalhos web para ChatGPT e Google no Chromium.
- Detecção e uso dos recursos reais do dispositivo; RAM e armazenamento não são adicionados por software.

## Compilar
Abra **Actions → Build Morvax I ISO → Run workflow**. Ao concluir, baixe o artefato `morvax-i-iso`.

## Limitações
- Esta primeira imagem destina-se a PCs/notebooks x86_64, não a celulares Android/ARM.
- Compatibilidade Windows não é garantida: DRM, anticheat, drivers e GPU podem impedir alguns jogos.
- ChatGPT e Google são atalhos web e exigem internet.
- Projeto experimental: faça testes em máquina virtual ou dispositivo secundário e mantenha backups.

## Pastas
- `archiso/profile/`: perfil Archiso.
- `scripts/`: utilitários.
- `.github/workflows/`: compilação automatizada.
