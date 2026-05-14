@echo off
title Executor K10 Store - E-Commerce
setlocal enabledelayedexpansion
cls

:menu
cls
echo ======================================================
echo          SISTEMA DE GESTAO K10 STORE .OUTLET
echo ======================================================
echo.
echo  [1] INICIAR LOJA COMPLETA (API + Front-end)
echo      - Loja: http://localhost:3000
echo      - Admin: http://localhost:3000/admin
echo.
echo  [2] INICIAR GERENCIADORA SaaS (Sistemas Externos)
echo      - Manager: http://localhost:3001
echo.
echo  [3] INICIAR AMBOS OS SISTEMAS
echo.
echo  [4] INSTALAR DEPENDENCIAS (npm install)
echo      - Recomendado se houver erros de execucao
echo.
echo  [5] RODAR SEED (Resetar Banco + Criar Admin)
echo      - Credenciais: admin@admin.com / admin123
echo.
echo  [6] SAIR
echo.
echo ======================================================
set /p opcao="Selecione uma operacao [1-6]: "

if "%opcao%"=="1" goto loja
if "%opcao%"=="2" goto manager
if "%opcao%"=="3" goto tudo
if "%opcao%"=="4" goto install
if "%opcao%"=="5" goto seed
if "%opcao%"=="6" exit
goto menu

:loja
echo.
echo [+] Iniciando API (Porta 5000)...
start "API - Loja" cmd /k "cd api && node index.js"
timeout /t 2 >nul
echo [+] Iniciando WEB (Porta 3000)...
start "WEB - Loja" cmd /k "cd web && npm run dev"
echo.
echo [!] Sistema iniciado com sucesso.
pause
goto menu

:manager
echo.
echo [+] Iniciando Manager API (Porta 6000)...
start "API - Manager" cmd /k "cd manager-api && node index.js"
timeout /t 2 >nul
echo [+] Iniciando Manager WEB (Porta 3001)...
start "WEB - Manager" cmd /k "cd manager-web && npm run dev -- -p 3001"
echo.
echo [!] Gerenciadora iniciada.
pause
goto menu

:tudo
echo.
echo [+] Iniciando todos os serviços...
start "API - Loja" cmd /k "cd api && node index.js"
start "WEB - Loja" cmd /k "cd web && npm run dev"
start "API - Manager" cmd /k "cd manager-api && node index.js"
start "WEB - Manager" cmd /k "cd manager-web && npm run dev -- -p 3001"
echo.
echo [!] Todos os sistemas estao subindo.
pause
goto menu

:install
echo.
echo [!] Verificando e instalando dependencias (isso pode demorar)...
echo [1/3] Instalando API...
cd api && call npm install --no-audit --no-fund && cd ..
echo [2/3] Instalando WEB...
cd web && call npm install --no-audit --no-fund && cd ..
echo [3/3] Instalando Manager API...
cd manager-api && call npm install --no-audit --no-fund && cd ..
echo.
echo [OK] Dependencias instaladas.
pause
goto menu

:seed
echo.
echo [!] ATENCAO: Isso ira resetar os produtos do banco.
set /p confirma="Deseja continuar? (S/N): "
if /i "%confirma%" neq "S" goto menu
echo [+] Populando banco de dados...
cd api && node seed.js && cd ..
echo.
echo [OK] Banco de dados pronto!
echo Admin: admin@admin.com / admin123
pause
goto menu
