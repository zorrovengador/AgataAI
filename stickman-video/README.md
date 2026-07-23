# Video Stickman — Reinvención Profesional

Video corto animado estilo stickman basado en el texto
**«Reinvención Profesional y el Valor de la Experiencia Senior»**.

## Salida

- `output/reinvention_profesional_stickman.mp4` — video final con narración en español

## Generar

```bash
pip install Pillow edge-tts
python3 generate_video.py
```

Requisitos: `ffmpeg`, `ffprobe`.

## Escenas

1. Título
2. El mito del fin
3. La verdad (15–20 años)
4. Tecnología para sanar
5. Economía del sustento
6. Liderazgo fraccional
7. Agencia de Uno
8. Escudo corporativo
9. Cierre — reclama tu valor

## TikTok vertical (30s)

- `output/reinvention_tiktok_30s.mp4` — 1080×1920, 30s, subtítulos + música de fondo
- Stickman estilo “happy stickman” (cabeza blanca, sonrisa, mechones, pies ovalados)
- Regenerar: `python3 generate_tiktok.py`

Música de fondo: Pixabay (uso libre). Narración: edge-tts (es-ES-AlvaroNeural).
