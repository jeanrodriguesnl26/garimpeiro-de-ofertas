@echo off
rem Chamado todo dia às 18h pelo Agendador de Tarefas do Windows ("Garimpeiro - top 5 do dia").
rem Monta a arte com as 5 ofertas de maior desconto do dia e anota o resultado em artes\rotina.log.
cd /d "%~dp0"
if not exist artes mkdir artes
"C:\Program Files\nodejs\node.exe" src\artes.mjs --top5 >> artes\rotina.log 2>&1
