#!/usr/bin/env python3
"""
Stickman short video: Reinvención Profesional y el Valor de la Experiencia Senior
"""

from __future__ import annotations

import asyncio
import math
import os
import shutil
import subprocess
import textwrap
from dataclasses import dataclass
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent
FRAMES = ROOT / "frames"
OUTPUT = ROOT / "output"
AUDIO = OUTPUT / "narration.mp3"
VIDEO_SILENT = OUTPUT / "video_silent.mp4"
VIDEO_FINAL = OUTPUT / "reinvention_profesional_stickman.mp4"
ARTIFACT = Path("/opt/cursor/artifacts/reinvention_profesional_stickman.mp4")

W, H = 1280, 720
FPS = 24
BG = (18, 22, 32)
INK = (235, 238, 245)
ACCENT = (74, 190, 168)
WARM = (232, 168, 92)
DANGER = (220, 96, 96)
SOFT = (120, 135, 160)
WHITE = (255, 255, 255)

FONT_REG = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
FONT_BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"


def font(size: int, bold: bool = False) -> ImageFont.FreeTypeFont:
    return ImageFont.truetype(FONT_BOLD if bold else FONT_REG, size)


@dataclass
class Scene:
    key: str
    title: str
    lines: list[str]
    narration: str
    seconds: float


SCENES: list[Scene] = [
    Scene(
        key="title",
        title="Reinvención Profesional",
        lines=["y el Valor de la Experiencia Senior"],
        narration=(
            "Reinvención profesional y el valor de la experiencia senior. "
            "Te han dicho que a tu edad el juego ha terminado."
        ),
        seconds=7.5,
    ),
    Scene(
        key="myth",
        title="El mito del fin",
        lines=[
            "Dicen que la IA te ha desplazado",
            "y que tu identidad se evaporó",
            "junto con el título corporativo.",
        ],
        narration=(
            "Es normal sentir desorientación, casi un duelo: "
            "se interrumpe tu seguridad, tu conexión social y quién eres en el mundo. "
            "Las máquinas analizan y deciden a una velocidad inalcanzable, "
            "y eso despierta una ansiedad existencial sobre tu relevancia."
        ),
        seconds=16.0,
    ),
    Scene(
        key="truth",
        title="La verdad",
        lines=[
            "A los cincuenta, tu carrera NO está acabada.",
            "Tienes 15 a 20 años de capacidad productiva plena:",
            "más horizonte que en todos tus veintes.",
        ],
        narration=(
            "Pero la creencia de que a los cincuenta tu carrera está acabada es un mito absoluto. "
            "Tienes por delante entre quince y veinte años de capacidad productiva plena: "
            "un horizonte mucho más largo del que tuviste en todos tus veintes."
        ),
        seconds=14.0,
    ),
    Scene(
        key="heal",
        title="Tecnología para sanar",
        lines=[
            "Plataformas como SOUL o Boon",
            "te ayudan a replantear el pánico",
            "y practicar conversaciones difíciles.",
        ],
        narration=(
            "Incluso para el impacto psicológico de esta transición, puedes apoyarte en la misma tecnología. "
            "Han surgido plataformas de bienestar y coaching, como Soul o Boon, "
            "compañeros digitales que te ayudan a sanar y prepararte para tu próximo gran movimiento."
        ),
        seconds=14.5,
    ),
    Scene(
        key="sustento",
        title="Economía del sustento",
        lines=[
            "Tus ancestros no dependían de un solo contrato.",
            "Construían capacidad constante de generar valor.",
            "Hoy debes evolucionar hacia esa misma economía.",
        ],
        narration=(
            "Tus ancestros no dependían de un solo contrato para justificar su lugar en la tribu. "
            "Ellos construían un sustento: una capacidad constante de generar valor y dignidad. "
            "Hoy debes evolucionar hacia esa misma economía. "
            "Paradójicamente, la inteligencia artificial que desestabilizó tu industria "
            "es ahora la palanca que te permitirá reclamar tu autonomía."
        ),
        seconds=18.0,
    ),
    Scene(
        key="fractional",
        title="Camino 1 · Liderazgo fraccional",
        lines=[
            "Ofrece tu juicio sénior a 3 o 4 empresas.",
            "Tu valor: ética, empatía y criterio crítico.",
            "Eres el filtro humano ante el caos de la IA.",
        ],
        narration=(
            "El primer camino es el liderazgo fraccional: "
            "en lugar de atarte a una corporación, ofreces tu juicio sénior a tres o cuatro empresas. "
            "Plataformas como Fractionus o Go Fractional emparejan tu experiencia con desafíos estratégicos. "
            "Tu valor no está en la velocidad, sino en el juicio, la empatía y la ética que los algoritmos no poseen."
        ),
        seconds=18.5,
    ),
    Scene(
        key="agency",
        title='Camino 2 · Agencia de Uno',
        lines=[
            "Con IA haces el trabajo de departamentos enteros.",
            "Asistente, estrategia, ventas: tu fuerza digital.",
            "Multiplicas impacto sin contratar un ejército.",
        ],
        narration=(
            "El segundo camino es el emprendimiento en solitario: una Agencia de Uno. "
            "Con un ecosistema de herramientas impulsadas por inteligencia artificial, "
            "puedes hacer el trabajo de departamentos enteros. "
            "La inteligencia artificial se convierte en tu fuerza laboral digital."
        ),
        seconds=16.0,
    ),
    Scene(
        key="shield",
        title="Si buscas un rol corporativo",
        lines=[
            "La IA también es tu escudo.",
            "Reclutamiento a ciegas, CV optimizado,",
            "simuladores de entrevista en tiempo real.",
        ],
        narration=(
            "Si decides buscar un rol corporativo tradicional, "
            "la inteligencia artificial se convierte en tu mayor escudo contra la discriminación. "
            "Sistemas a ciegas, herramientas para optimizar tu currículum "
            "y simuladores de entrevista desmantelan el estereotipo de que te resistes al cambio."
        ),
        seconds=15.0,
    ),
    Scene(
        key="close",
        title="Reclama tu valor",
        lines=[
            "Las máquinas ejecutan. Tú das sentido.",
            "Piensa, conecta y lidera.",
            "Construye tu sustento inquebrantable.",
        ],
        narration=(
            "No te dejes consumir por el pánico. "
            "La inteligencia artificial procesa señales, "
            "pero los seres humanos interpretan el significado y toman decisiones con peso moral. "
            "Usa a las máquinas para automatizar lo rutinario, mientras tú piensas, conectas y lideras. "
            "Es el momento de reclamar tu valor histórico y construir, de una vez por todas, "
            "tu sustento inquebrantable."
        ),
        seconds=18.0,
    ),
]


def ease(t: float) -> float:
    t = max(0.0, min(1.0, t))
    return t * t * (3 - 2 * t)


def wrap_text(text: str, width: int = 42) -> list[str]:
    return textwrap.wrap(text, width=width) or [""]


def draw_bg(draw: ImageDraw.ImageDraw, t: float, mood: str = "neutral") -> None:
    draw.rectangle([0, 0, W, H], fill=BG)
    # subtle atmosphere bands
    for i in range(8):
        y = int(80 + i * 80 + 8 * math.sin(t * 0.7 + i))
        c = 22 + i * 2
        draw.line([(0, y), (W, y)], fill=(c, c + 4, c + 10), width=1)
    # ground
    draw.line([(80, 560), (W - 80, 560)], fill=(55, 65, 85), width=2)
    if mood == "hope":
        draw.ellipse([980, 40, 1180, 180], outline=ACCENT, width=2)
    elif mood == "danger":
        for i in range(3):
            x = 980 + i * 40
            draw.line([(x, 60), (x + 20, 140)], fill=DANGER, width=3)


def stickman(
    draw: ImageDraw.ImageDraw,
    x: float,
    y: float,
    scale: float = 1.0,
    pose: str = "stand",
    phase: float = 0.0,
    color: tuple[int, int, int] = INK,
    width: int = 4,
) -> None:
    s = scale
    head_r = 22 * s
    # body proportions
    neck = y - 70 * s
    hip = y
    shoulder = y - 95 * s

    # pose offsets
    la = ra = ll = rl = (0.0, 0.0)  # arm/leg end deltas from joints
    lean = 0.0
    head_dy = 0.0

    swing = math.sin(phase * math.pi * 2)

    if pose == "stand":
        la, ra = (-55 * s, 35 * s), (55 * s, 35 * s)
        ll, rl = (-25 * s, 95 * s), (25 * s, 95 * s)
    elif pose == "sad":
        lean = 12 * s
        head_dy = 10 * s
        la, ra = (-20 * s, 55 * s), (20 * s, 55 * s)
        ll, rl = (-20 * s, 95 * s), (30 * s, 95 * s)
    elif pose == "think":
        la, ra = (-40 * s, 20 * s), (25 * s, -35 * s)
        ll, rl = (-22 * s, 95 * s), (28 * s, 95 * s)
    elif pose == "walk":
        la, ra = (-50 * s + 20 * swing * s, 30 * s), (50 * s - 20 * swing * s, 30 * s)
        ll, rl = (-30 * s - 25 * swing * s, 95 * s), (30 * s + 25 * swing * s, 95 * s)
    elif pose == "point":
        la, ra = (-45 * s, 40 * s), (90 * s, -10 * s)
        ll, rl = (-25 * s, 95 * s), (25 * s, 95 * s)
    elif pose == "celebrate":
        bounce = abs(math.sin(phase * math.pi * 2)) * 12 * s
        shoulder -= bounce
        neck -= bounce
        hip -= bounce
        la, ra = (-70 * s, -50 * s), (70 * s, -50 * s)
        ll, rl = (-28 * s, 95 * s), (28 * s, 95 * s)
    elif pose == "lead":
        la, ra = (-35 * s, 25 * s), (70 * s, -5 * s)
        ll, rl = (-20 * s, 95 * s), (30 * s, 95 * s)
    elif pose == "work":
        la, ra = (-15 * s, 45 * s), (55 * s, 20 * s)
        ll, rl = (-22 * s, 95 * s), (28 * s, 95 * s)
    else:
        la, ra = (-55 * s, 35 * s), (55 * s, 35 * s)
        ll, rl = (-25 * s, 95 * s), (25 * s, 95 * s)

    hx = x + lean
    hy = neck - head_r + head_dy
    # head
    draw.ellipse(
        [hx - head_r, hy - head_r, hx + head_r, hy + head_r],
        outline=color,
        width=width,
    )
    # body
    draw.line([(hx, hy + head_r), (x, hip)], fill=color, width=width)
    # arms
    draw.line([(hx, shoulder), (hx + la[0], shoulder + la[1])], fill=color, width=width)
    draw.line([(hx, shoulder), (hx + ra[0], shoulder + ra[1])], fill=color, width=width)
    # legs
    draw.line([(x, hip), (x + ll[0], hip + ll[1])], fill=color, width=width)
    draw.line([(x, hip), (x + rl[0], hip + rl[1])], fill=color, width=width)


def draw_robot(draw: ImageDraw.ImageDraw, x: float, y: float, phase: float, scale: float = 1.0) -> None:
    s = scale
    pulse = 1 + 0.05 * math.sin(phase * math.pi * 2)
    w, h = 50 * s * pulse, 60 * s
    draw.rounded_rectangle([x - w / 2, y - h, x + w / 2, y], outline=SOFT, width=3, radius=8)
    draw.ellipse([x - 12 * s, y - h - 18 * s, x + 12 * s, y - h + 6 * s], outline=SOFT, width=3)
    # eyes
    eye = ACCENT if math.sin(phase * 8) > 0 else SOFT
    draw.ellipse([x - 16 * s, y - h + 18 * s, x - 4 * s, y - h + 30 * s], fill=eye)
    draw.ellipse([x + 4 * s, y - h + 18 * s, x + 16 * s, y - h + 30 * s], fill=eye)
    # arms/legs
    draw.line([(x - w / 2, y - h / 2), (x - w / 2 - 25 * s, y - 10 * s)], fill=SOFT, width=3)
    draw.line([(x + w / 2, y - h / 2), (x + w / 2 + 25 * s, y - 10 * s)], fill=SOFT, width=3)
    draw.line([(x - 12 * s, y), (x - 18 * s, y + 40 * s)], fill=SOFT, width=3)
    draw.line([(x + 12 * s, y), (x + 18 * s, y + 40 * s)], fill=SOFT, width=3)


def draw_phone(draw: ImageDraw.ImageDraw, x: float, y: float, label: str) -> None:
    draw.rounded_rectangle([x - 35, y - 70, x + 35, y + 70], outline=ACCENT, width=3, radius=10)
    draw.rectangle([x - 25, y - 50, x + 25, y + 40], outline=ACCENT, width=2)
    f = font(14, True)
    bbox = draw.textbbox((0, 0), label, font=f)
    tw = bbox[2] - bbox[0]
    draw.text((x - tw / 2, y - 20), label, fill=ACCENT, font=f)


def draw_building(draw: ImageDraw.ImageDraw, x: float, y: float, floors: int = 3) -> None:
    bw, bh = 70, 30 * floors + 20
    draw.rectangle([x, y - bh, x + bw, y], outline=WARM, width=2)
    for i in range(floors):
        for j in range(2):
            wx = x + 12 + j * 28
            wy = y - bh + 15 + i * 30
            draw.rectangle([wx, wy, wx + 16, wy + 16], outline=WARM, width=2)


def draw_path_fork(draw: ImageDraw.ImageDraw, x: float, y: float) -> None:
    draw.line([(x, y), (x, y - 80)], fill=ACCENT, width=3)
    draw.line([(x, y - 80), (x - 120, y - 140)], fill=WARM, width=3)
    draw.line([(x, y - 80), (x + 120, y - 140)], fill=ACCENT, width=3)


def draw_title_block(draw: ImageDraw.ImageDraw, title: str, lines: list[str], alpha_t: float) -> None:
    f_title = font(36, True)
    f_body = font(24)
    y0 = 70
    bbox = draw.textbbox((0, 0), title, font=f_title)
    tw = bbox[2] - bbox[0]
    color = tuple(int(c * ease(alpha_t) + BG[i] * (1 - ease(alpha_t))) for i, c in enumerate(INK))
    # Actually just use INK with fade via simpler approach - draw at full after fade in
    if alpha_t > 0.05:
        draw.text(((W - tw) / 2, y0), title, fill=INK if alpha_t > 0.3 else SOFT, font=f_title)
        # underline accent
        draw.line(
            [((W - tw) / 2, y0 + 48), ((W - tw) / 2 + tw * ease(alpha_t), y0 + 48)],
            fill=ACCENT,
            width=3,
        )
    y = y0 + 70
    for line in lines:
        for wrapped in wrap_text(line, 48):
            bb = draw.textbbox((0, 0), wrapped, font=f_body)
            lw = bb[2] - bb[0]
            if alpha_t > 0.2:
                draw.text(((W - lw) / 2, y), wrapped, fill=INK, font=f_body)
            y += 34


def render_scene_frame(scene: Scene, local_t: float, duration: float) -> Image.Image:
    img = Image.new("RGB", (W, H), BG)
    draw = ImageDraw.Draw(img)
    progress = local_t / max(duration, 0.001)
    fade_in = ease(min(1.0, local_t / 0.6))
    phase = local_t * 0.8

    mood = {
        "title": "neutral",
        "myth": "danger",
        "truth": "hope",
        "heal": "hope",
        "sustento": "neutral",
        "fractional": "hope",
        "agency": "hope",
        "shield": "hope",
        "close": "hope",
    }.get(scene.key, "neutral")

    draw_bg(draw, local_t, mood)
    draw_title_block(draw, scene.title, scene.lines, fade_in)

    key = scene.key
    if key == "title":
        stickman(draw, W / 2, 520, 1.35, "think", phase)
        # floating question marks becoming sparks
        for i, ch in enumerate("?!"):
            ox = 180 + i * 780
            oy = 280 + 20 * math.sin(phase * 2 + i)
            draw.text((ox, oy), ch, fill=WARM if i else DANGER, font=font(48, True))

    elif key == "myth":
        stickman(draw, 420, 520, 1.3, "sad", phase)
        draw_robot(draw, 860, 430, phase, 1.3)
        # pressure arrows
        for i in range(3):
            y = 300 + i * 40
            ax = 700 + 10 * math.sin(phase * 3 + i)
            draw.line([(ax, y), (ax - 80, y + 10)], fill=DANGER, width=3)
            draw.polygon([(ax - 80, y + 10), (ax - 60, y), (ax - 60, y + 20)], fill=DANGER)

    elif key == "truth":
        stickman(draw, 360, 520, 1.25, "celebrate" if progress > 0.35 else "stand", phase)
        # horizon years markers
        for i, label in enumerate(["+15", "+20"]):
            x = 780 + i * 160
            hgt = 80 + i * 40 + 10 * math.sin(phase + i)
            draw.rectangle([x, 520 - hgt, x + 50, 520], outline=ACCENT, width=3)
            draw.text((x - 5, 520 - hgt - 36), label, fill=ACCENT, font=font(22, True))
        draw.text((760, 540), "años de capacidad plena", fill=SOFT, font=font(18))

    elif key == "heal":
        stickman(draw, 380, 520, 1.2, "think", phase)
        draw_phone(draw, 720, 430, "SOUL")
        draw_phone(draw, 860, 430, "Boon")
        # heart pulse
        r = 14 + 4 * abs(math.sin(phase * 4))
        cx, cy = 580, 360
        draw.ellipse([cx - r, cy - r, cx + r, cy + r], outline=ACCENT, width=3)

    elif key == "sustento":
        # ancestors left, modern right
        stickman(draw, 280, 520, 1.0, "stand", phase * 0.5, color=WARM)
        stickman(draw, 420, 520, 1.0, "walk", phase, color=WARM)
        draw_path_fork(draw, 700, 520)
        stickman(draw, 900, 420, 1.15, "lead", phase, color=INK)
        draw.text((230, 540), "ancestros", fill=WARM, font=font(16))
        draw.text((850, 250), "sustento", fill=ACCENT, font=font(18, True))

    elif key == "fractional":
        stickman(draw, W / 2, 500, 1.15, "lead", phase)
        for i in range(3):
            bx = 220 + i * 320
            draw_building(draw, bx, 520, floors=2 + i % 2)
            # connection lines
            draw.line([(W / 2, 400), (bx + 35, 420)], fill=ACCENT, width=2)
        draw.text((W / 2 - 90, 540), "juicio · empatía · ética", fill=WARM, font=font(18, True))

    elif key == "agency":
        stickman(draw, 420, 520, 1.2, "work", phase)
        # tool nodes
        tools = ["Carly", "Storyflow", "Apollo"]
        for i, name in enumerate(tools):
            ang = -0.6 + i * 0.6 + 0.1 * math.sin(phase + i)
            tx = 780 + math.cos(ang) * 40
            ty = 340 + i * 70
            draw.rounded_rectangle([tx - 70, ty - 22, tx + 70, ty + 22], outline=ACCENT, width=2, radius=8)
            bb = draw.textbbox((0, 0), name, font=font(18, True))
            tw = bb[2] - bb[0]
            draw.text((tx - tw / 2, ty - 10), name, fill=ACCENT, font=font(18, True))
            draw.line([(500, 420), (tx - 70, ty)], fill=SOFT, width=2)
        draw_robot(draw, 980, 500, phase, 0.85)

    elif key == "shield":
        stickman(draw, 500, 520, 1.2, "stand", phase)
        # shield
        sx, sy = 780, 400
        shield = [
            (sx, sy - 90),
            (sx + 70, sy - 50),
            (sx + 55, sy + 50),
            (sx, sy + 90),
            (sx - 55, sy + 50),
            (sx - 70, sy - 50),
        ]
        draw.polygon(shield, outline=ACCENT, width=3)
        draw.text((sx - 45, sy - 12), "mérito", fill=ACCENT, font=font(20, True))
        # blocked age tags
        for i, tag in enumerate(["edad", "año grad."]):
            y = 280 + i * 40
            draw.line([(200, y), (380, y)], fill=DANGER, width=2)
            draw.text((200, y - 18), tag, fill=DANGER, font=font(16))

    elif key == "close":
        stickman(draw, W / 2, 500, 1.4, "celebrate" if progress > 0.4 else "point", phase)
        # rising sun arcs
        for i in range(3):
            r = 80 + i * 35
            draw.arc([W / 2 - r, 380 - r, W / 2 + r, 380 + r], start=200, end=340, fill=WARM, width=2)
        draw.text((W / 2 - 160, 560), "Tu sustento inquebrantable", fill=ACCENT, font=font(22, True))

    # footer progress
    bar_w = int((W - 160) * progress)
    draw.rectangle([80, H - 28, W - 80, H - 22], outline=(40, 48, 64), width=1)
    if bar_w > 0:
        draw.rectangle([80, H - 28, 80 + bar_w, H - 22], fill=ACCENT)

    return img


async def synthesize_narration() -> float:
    """Generate full narration audio; return duration seconds."""
    import edge_tts

    OUTPUT.mkdir(parents=True, exist_ok=True)
    full_text = " ".join(s.narration for s in SCENES)
    # Slight pauses between scenes
    parts = [s.narration for s in SCENES]
    text = ' ... '.join(parts)

    communicate = edge_tts.Communicate(text, voice="es-ES-AlvaroNeural", rate="-5%")
    await communicate.save(str(AUDIO))

    # probe duration with ffprobe
    probe = subprocess.run(
        [
            "ffprobe",
            "-v",
            "error",
            "-show_entries",
            "format=duration",
            "-of",
            "default=noprint_wrappers=1:nokey=1",
            str(AUDIO),
        ],
        capture_output=True,
        text=True,
        check=True,
    )
    return float(probe.stdout.strip())


def allocate_scene_durations(audio_duration: float) -> list[float]:
    weights = [s.seconds for s in SCENES]
    total_w = sum(weights)
    # Match video length to audio (+ tiny pad)
    target = audio_duration + 0.4
    return [target * (w / total_w) for w in weights]


def render_all_frames(durations: list[float]) -> int:
    if FRAMES.exists():
        shutil.rmtree(FRAMES)
    FRAMES.mkdir(parents=True, exist_ok=True)

    frame_idx = 0
    for scene, dur in zip(SCENES, durations):
        n_frames = max(1, int(round(dur * FPS)))
        for i in range(n_frames):
            local_t = i / FPS
            img = render_scene_frame(scene, local_t, dur)
            img.save(FRAMES / f"frame_{frame_idx:06d}.png")
            frame_idx += 1
            if frame_idx % 48 == 0:
                print(f"  rendered {frame_idx} frames...", flush=True)
    return frame_idx


def encode_video(n_frames: int) -> None:
    OUTPUT.mkdir(parents=True, exist_ok=True)
    # silent video from frames
    subprocess.run(
        [
            "ffmpeg",
            "-y",
            "-framerate",
            str(FPS),
            "-i",
            str(FRAMES / "frame_%06d.png"),
            "-c:v",
            "libx264",
            "-pix_fmt",
            "yuv420p",
            "-crf",
            "20",
            "-preset",
            "medium",
            str(VIDEO_SILENT),
        ],
        check=True,
        capture_output=True,
    )
    # mux audio
    subprocess.run(
        [
            "ffmpeg",
            "-y",
            "-i",
            str(VIDEO_SILENT),
            "-i",
            str(AUDIO),
            "-c:v",
            "copy",
            "-c:a",
            "aac",
            "-b:a",
            "192k",
            "-shortest",
            str(VIDEO_FINAL),
        ],
        check=True,
        capture_output=True,
    )
    ARTIFACT.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(VIDEO_FINAL, ARTIFACT)
    print(f"Video ready: {VIDEO_FINAL}")
    print(f"Artifact: {ARTIFACT}")
    print(f"Frames: {n_frames}, duration ~{n_frames / FPS:.1f}s")


def main() -> None:
    print("1/3 Generating Spanish narration (edge-tts)...")
    audio_dur = asyncio.run(synthesize_narration())
    print(f"   Audio duration: {audio_dur:.1f}s")

    durations = allocate_scene_durations(audio_dur)
    print("2/3 Rendering stickman frames...")
    n_frames = render_all_frames(durations)

    print("3/3 Encoding MP4...")
    encode_video(n_frames)
    print("Done.")


if __name__ == "__main__":
    main()
