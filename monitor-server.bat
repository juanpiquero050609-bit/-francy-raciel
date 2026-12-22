@echo off
cd /d "C:\Users\Juan Carlos\proyectos\francy-raciel"
:START
netstat -an | find ":3100" >nul
if errorlevel 1 (
    echo No hay servidor en el puerto 3100
    echo Iniciando...
    start "FrancyRaciel" cmd /c "npx next dev -p 3100" > server.log 2>&1
    timeout /t 5 >nul
    goto START
) else (
    echo Servidor ya en puerto 3100
)
timeout /t 3600 >nul