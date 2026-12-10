@echo off
rem Chamado de hora em hora pelo Agendador de Tarefas do Windows ("Garimpeiro - artes do Instagram").
rem Monta as artes das ofertas novas em artes\ e anota o resultado em artes\rotina.log.
cd /d "%~dp0"
if not exist artes mkdir artes
"C:\Program Files\nodejs\node.exe" src\artes.mjs >> artes\rotina.log 2>&1
