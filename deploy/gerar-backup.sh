#!/usr/bin/env bash
# Gera o .bkp do dia em backup/gerado (serviço webnet-tecnico-envio, como root). O app gera com o próprio usuário
# e já cifrado; a pasta é do root, então nem o app nem o envio trocam o arquivo.
# Falha aqui não interrompe o serviço: sem o arquivo "pronto", ele registra o erro na tela Backup.
set -uo pipefail
umask 027
APP=/opt/webnet-tecnico
DESTINO="$APP/backup/gerado"
cd "$DESTINO" || exit 1
rm -f pronto ./*.parcial
nome="backup-$(date +%F).bkp"
if (cd "$APP/backend" && runuser -u webnet-tecnico -- .venv/bin/python -B -m app.backup_cli gerar) > "$nome.parcial" \
  && [ -s "$nome.parcial" ] && chgrp webnet-tecnico-envio "$nome.parcial" && mv -f "$nome.parcial" "$nome"; then
  find . -maxdepth 1 -name 'backup-*.bkp' ! -name "$nome" -delete
  touch pronto && chgrp webnet-tecnico-envio pronto
else
  rm -f "$nome.parcial"
  echo "O app não gerou o backup." >&2
fi
exit 0
