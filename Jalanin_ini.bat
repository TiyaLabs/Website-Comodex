@echo off
title COMODEX Dashboard Server
color 0A

echo ========================================================
echo                 MEMULAI APLIKASI COMODEX
echo ========================================================
echo.
echo Mohon jangan tutup jendela hitam ini selama Anda menggunakan aplikasi!
echo (Jika jendela ini ditutup, aplikasi di browser akan ikut mati/error)
echo.
echo Sedang menyalakan server lokal dan membuka browser secara otomatis...
echo Silakan tunggu beberapa detik...
echo.

npm run dev -- --open

echo.
echo Server telah berhenti.
pause
