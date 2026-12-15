#!/usr/bin/env bash
# Confere se o site no ar é o que esta execução acabou de publicar (site/versao.txt).
# Se não for, cria um commit vazio para destravar a próxima execução (a cada 10 minutos).
set -u
esperado=$(cat site/versao.txt)
for i in $(seq 1 "${TENTATIVAS:-12}"); do
  no_ar=$(curl -fsSL --max-time 15 "${URL_DO_SITE%/}/versao.txt?v=$esperado-$i" 2>/dev/null | tr -d '\r\n')
  if [ "$no_ar" = "$esperado" ]; then echo "No ar: $esperado"; exit 0; fi
  sleep "${ESPERA:-10}"
done

idade=$(( $(date +%s) - $(git log -1 --format=%ct) ))
if [ "$idade" -lt 3600 ]; then
  echo "::error::O site no ar continua desatualizado mesmo com um commit recente. Confira Settings > Pages."
  exit 1
fi
echo "::warning::O GitHub disse que publicou, mas o site no ar não mudou. Criando um commit novo para destravar."
git config user.name 'github-actions[bot]'
git config user.email '41898282+github-actions[bot]@users.noreply.github.com'
git commit --allow-empty -m 'Destravar a publicação do site' && git push
