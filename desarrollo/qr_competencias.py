#!/usr/bin/env python3
"""Dibuja el QR para pasar la app de competencias (pip install segno).
Uso, desde la raíz del repositorio:  python3 desarrollo/qr_competencias.py"""
import os, segno
RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
segno.make('https://alvarobonilla1980.github.io/propuestas-mejora/competencias/', error='m', micro=False).save(os.path.join(RAIZ, 'competencias', 'qr.png'), scale=16, border=4, dark='#06396b')
