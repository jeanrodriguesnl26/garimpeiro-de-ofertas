' Roda o .cmd recebido sem abrir janela (usado pelo Agendador de Tarefas do Windows).
' Uso: wscript.exe rodar-oculto.vbs rotina-artes.cmd
pasta = CreateObject("Scripting.FileSystemObject").GetParentFolderName(WScript.ScriptFullName)
CreateObject("WScript.Shell").Run """" & pasta & "\" & WScript.Arguments(0) & """", 0, True
