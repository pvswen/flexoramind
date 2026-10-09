@echo off
rem Finaliza a rodada do redesign "Duas metades" na maquina local.
rem Uso: duplo clique neste arquivo. Resultado em tools\redesign-resultado.txt
setlocal
cd /d "%~dp0\.."
set LOG=tools\redesign-resultado.txt
echo Redesign - verificacao local %DATE% %TIME% > %LOG%

where npm >nul 2>nul || set "PATH=C:\Users\Pedro\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin;%PATH%"
if exist ".runtime\java\jdk-21.0.12.1+1\bin\java.exe" (
  set "JAVA_HOME=%CD%\.runtime\java\jdk-21.0.12.1+1"
  set "PATH=%CD%\.runtime\java\jdk-21.0.12.1+1\bin;%PATH%"
)
if not defined PLAYWRIGHT_CHANNEL set PLAYWRIGHT_CHANNEL=msedge

echo [1/4] Removendo arquivo antigo da camada de transicao...
if exist src\styles\redesign-bridge.css del /q src\styles\redesign-bridge.css
if exist src\styles rmdir src\styles 2>nul
echo [1/4] ok >> %LOG%

echo [2/4] npm install...
call npm install >> %LOG% 2>&1 || (echo [2/4] FALHOU >> %LOG% & goto fim)
echo [2/4] ok >> %LOG%

echo [3/4] npm run check (tipagem, testes, auditorias, versao, build)...
call npm run check >> %LOG% 2>&1 || (echo [3/4] FALHOU >> %LOG% & goto fim)
echo [3/4] ok >> %LOG%

echo [4/4] npm run test:e2e (emulador Firebase + navegador)...
call npm run test:e2e >> %LOG% 2>&1 || (echo [4/4] FALHOU >> %LOG% & goto fim)
echo [4/4] ok >> %LOG%
echo TUDO OK >> %LOG%

:fim
echo.
echo Concluido. Resultado salvo em %LOG%
start notepad %LOG%
endlocal
