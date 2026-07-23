#!/usr/bin/env python3
"""
TikTok vertical (9:16) — 30s stickman video
Style based on happy-stickman reference (round white head, smile, hair tufts, oval feet).
"""

from __future__ import annotations

import asyncio
import math
import shutil
import subprocess
from dataclasses import dataclass
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent
ASSETS = ROOT / "assets"
FRAMES = ROOT / "frames_tiktok"
OUTPUT = ROOT / "output"
AUDIO_VOICE = OUTPUT / "tiktok_voice.mp3"
AUDIO_MUSIC = ASSETS / "bg2.mp3"
AUDIO_MIX = OUTPUT / "tiktok_mix.mp3"
VIDEO_SILENT = OUTPUT / "tiktok_silent.mp4"
VIDEO_FINAL = OUTPUT / "reinvention_tiktok_30s.mp4"
ARTIFACT = Path("/opt/cursor/artifacts/reinvention_tiktok_30s.mp4")

# TikTok vertical
W, H = 1080, 1920
FPS = 30
DURATION = 30.0

BG_TOP = (14, 18, 28)
BG_BOT = (28, 42, 58)
INK = (18, 18, 22)
WHITE = (255, 255, 255)
ACCENT = (56, 200, 170)
WARM = (255, 186, 72)
SOFT = (160, 175, 200)
SUB_BG = (0, 0, 0)
DANGER = (230, 80, 90)

FONT_REG = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
FONT_BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"


def font(size: int, bold: bool = False) -> ImageFont.FreeTypeFont:
    return ImageFont.truetype(FONT_BOLD if bold else FONT_REG, size)


@dataclass
class Beat:
    start: float
    end: float
    title: str
    subtitle: str  # on-screen TikTok caption
    pose: str
    mood: str


# Tight 30s beats with captions (Spanish)
BEATS: list[Beat] = [
    Beat(0.0, 4.0, "Reinvención Profesional", "Te dijeron que a tu edad\nel juego terminó…", "sad", "dark"),
    Beat(4.0, 9.0, "Mito absoluto", "Tienes 15–20 años\nde capacidad plena", "celebrate", "hope"),
    Beat(9.0, 15.0, "Camino 1", "Liderazgo fraccional:\ntu juicio a 3–4 empresas", "lead", "hope"),
    Beat(15.0, 21.0, "Camino 2", "Agencia de Uno:\nla IA es tu equipo", "work", "hope"),
    Beat(21.0, 26.0, "Tu valor", "Ética · Empatía · Criterio\nLo que la IA no tiene", "point", "hope"),
    Beat(26.0, 30.0, "Reclama tu valor", "Las máquinas ejecutan.\nTú das sentido.", "celebrate", "hope"),
]

NARRATION = (
    "Te dijeron que a tu edad el juego terminó. Es un mito. "
    "Tienes quince a veinte años de capacidad productiva plena. "
    "Camino uno: liderazgo fraccional, ofrece tu juicio sénior a varias empresas. "
    "Camino dos: Agencia de Uno, con inteligencia artificial como tu equipo. "
    "Tu valor es ética, empatía y criterio. "
    "Las máquinas ejecutan. Tú das sentido. Reclama tu valor."
)


def lerp(a: float, b: float, t: float) -> float:
    return a + (b - a) * t


def ease(t: float) -> float:
    t = max(0.0, min(1.0, t))
    return t * t * (3 - 2 * t)


def gradient_bg(img: Image.Image, mood: str, t: float) -> None:
    draw = ImageDraw.Draw(img)
    if mood == "dark":
        top, bot = (22, 16, 20), (40, 22, 28)
    else:
        top, bot = BG_TOP, BG_BOT
        # subtle teal wash
        bot = (24, 55, 62)
    for y in range(H):
        p = y / (H - 1)
        # soft wave
        p2 = p + 0.02 * math.sin(t * 1.2 + y * 0.01)
        p2 = max(0, min(1, p2))
        c = tuple(int(lerp(top[i], bot[i], p2)) for i in range(3))
        draw.line([(0, y), (W, y)], fill=c)
    # ground line
    draw.line([(80, 1380), (W - 80, 1380)], fill=(70, 90, 110), width=3)


def draw_happy_stickman(
    draw: ImageDraw.ImageDraw,
    cx: float,
    cy: float,
    scale: float = 1.0,
    pose: str = "stand",
    phase: float = 0.0,
    expression: str = "happy",
) -> None:
    """
    Stickman matching reference:
    - large white round head, black outline
    - oval eyes, smile, 3 hair tufts
    - thick black body line
    - rounded hands with fingers
    - oval black feet
    """
    s = scale
    line_w = max(6, int(10 * s))
    head_r = 70 * s

    swing = math.sin(phase * math.pi * 2)
    bounce = 0.0

    # default limb endpoints relative to joints
    # shoulder at top of torso, hip at bottom
    torso_len = 160 * s
    arm_len = 110 * s
    leg_len = 130 * s

    if pose == "sad":
        expression = "sad"
        la_ang, ra_ang = 2.4, 0.75  # arms down
        ll_ang, rl_ang = 1.9, 1.25
        head_tilt = 0.08
        bounce = 4 * s * abs(math.sin(phase))
    elif pose == "celebrate":
        expression = "happy"
        bounce = 18 * s * abs(math.sin(phase * math.pi * 2))
        la_ang, ra_ang = -2.3 + 0.15 * swing, -0.85 - 0.15 * swing  # arms up V
        ll_ang, rl_ang = 2.2, 0.95
        head_tilt = 0.0
    elif pose == "lead":
        expression = "happy"
        la_ang, ra_ang = 2.5, -0.35  # point right
        ll_ang, rl_ang = 2.05, 1.1
        head_tilt = -0.05
    elif pose == "work":
        expression = "focus"
        la_ang, ra_ang = 1.9, 0.55
        ll_ang, rl_ang = 2.1, 1.05
        head_tilt = 0.05
    elif pose == "point":
        expression = "happy"
        la_ang, ra_ang = 2.3, -0.2
        ll_ang, rl_ang = 2.15, 1.0
        head_tilt = 0.0
    else:  # stand
        expression = "happy"
        la_ang, ra_ang = 2.5 + 0.1 * swing, 0.65 - 0.1 * swing
        ll_ang, rl_ang = 2.15, 1.0
        head_tilt = 0.0

    hip_y = cy - bounce
    shoulder_y = hip_y - torso_len
    head_cx = cx + head_tilt * 40 * s
    head_cy = shoulder_y - head_r * 0.85

    def polar(ox, oy, ang, length):
        return ox + math.cos(ang) * length, oy + math.sin(ang) * length

    # Legs
    lx, ly = polar(cx, hip_y, ll_ang, leg_len)
    rx, ry = polar(cx, hip_y, rl_ang, leg_len)
    draw.line([(cx, hip_y), (lx, ly)], fill=INK, width=line_w)
    draw.line([(cx, hip_y), (rx, ry)], fill=INK, width=line_w)
    # Feet (black ovals)
    fw, fh = 38 * s, 16 * s
    draw.ellipse([lx - fw / 2, ly - fh / 3, lx + fw / 2, ly + fh * 0.7], fill=INK)
    draw.ellipse([rx - fw / 2, ry - fh / 3, rx + fw / 2, ry + fh * 0.7], fill=INK)

    # Torso
    draw.line([(cx, shoulder_y), (cx, hip_y)], fill=INK, width=line_w)

    # Arms
    lax, lay = polar(cx, shoulder_y + 8 * s, la_ang, arm_len)
    rax, ray = polar(cx, shoulder_y + 8 * s, ra_ang, arm_len)
    draw.line([(cx, shoulder_y + 8 * s), (lax, lay)], fill=INK, width=line_w)
    draw.line([(cx, shoulder_y + 8 * s), (rax, ray)], fill=INK, width=line_w)

    # Hands — white palm + 4 stubby fingers (reference style)
    def hand(hx, hy, ang):
        hr = 16 * s
        lw = max(3, int(4 * s))
        draw.ellipse(
            [hx - hr, hy - hr, hx + hr, hy + hr],
            fill=WHITE,
            outline=INK,
            width=lw,
        )
        # finger base angle: point outward along arm direction
        base = ang
        spreads = [-0.55, -0.18, 0.18, 0.55]
        for da in spreads:
            fx = hx + math.cos(base + da) * (hr + 12 * s)
            fy = hy + math.sin(base + da) * (hr + 12 * s)
            mx = hx + math.cos(base + da) * (hr * 0.4)
            my = hy + math.sin(base + da) * (hr * 0.4)
            draw.line([(mx, my), (fx, fy)], fill=INK, width=lw)
            fr = 5.5 * s
            draw.ellipse(
                [fx - fr, fy - fr, fx + fr, fy + fr],
                fill=WHITE,
                outline=INK,
                width=2,
            )

    hand(lax, lay, la_ang)
    hand(rax, ray, ra_ang)

    # Head (white circle)
    draw.ellipse(
        [head_cx - head_r, head_cy - head_r, head_cx + head_r, head_cy + head_r],
        fill=WHITE,
        outline=INK,
        width=max(5, int(7 * s)),
    )

    # Hair: 3 short curls on top-left (like reference)
    hair_w = max(3, int(4 * s))
    for ox, oy, r in [(-34, -58, 16), (-14, -68, 15), (8, -64, 14)]:
        x0 = head_cx + ox * s
        y0 = head_cy + oy * s
        rr = r * s
        draw.arc(
            [x0 - rr, y0 - rr * 0.6, x0 + rr, y0 + rr * 1.1],
            start=220,
            end=310,
            fill=INK,
            width=hair_w,
        )

    # Face
    eye_y = head_cy - 6 * s
    eye_dx = 24 * s
    eye_w, eye_h = 9 * s, 15 * s
    brow_w = max(3, int(4 * s))
    if expression == "sad":
        draw.ellipse(
            [head_cx - eye_dx - eye_w, eye_y - eye_h * 0.35, head_cx - eye_dx + eye_w, eye_y + eye_h * 0.45],
            fill=INK,
        )
        draw.ellipse(
            [head_cx + eye_dx - eye_w, eye_y - eye_h * 0.35, head_cx + eye_dx + eye_w, eye_y + eye_h * 0.45],
            fill=INK,
        )
        # angled brows (worried)
        draw.line(
            [(head_cx - 38 * s, eye_y - 18 * s), (head_cx - 8 * s, eye_y - 28 * s)],
            fill=INK,
            width=brow_w,
        )
        draw.line(
            [(head_cx + 8 * s, eye_y - 28 * s), (head_cx + 38 * s, eye_y - 18 * s)],
            fill=INK,
            width=brow_w,
        )
        # clear frown (downward arc)
        draw.arc(
            [head_cx - 26 * s, head_cy + 28 * s, head_cx + 26 * s, head_cy + 58 * s],
            start=200,
            end=340,
            fill=INK,
            width=max(4, int(5 * s)),
        )
    else:
        draw.ellipse(
            [head_cx - eye_dx - eye_w, eye_y - eye_h, head_cx - eye_dx + eye_w, eye_y + eye_h],
            fill=INK,
        )
        draw.ellipse(
            [head_cx + eye_dx - eye_w, eye_y - eye_h, head_cx + eye_dx + eye_w, eye_y + eye_h],
            fill=INK,
        )
        # arched brows
        draw.arc(
            [head_cx - 42 * s, eye_y - 36 * s, head_cx - 6 * s, eye_y - 8 * s],
            start=200,
            end=340,
            fill=INK,
            width=brow_w,
        )
        draw.arc(
            [head_cx + 6 * s, eye_y - 36 * s, head_cx + 42 * s, eye_y - 8 * s],
            start=200,
            end=340,
            fill=INK,
            width=brow_w,
        )
        # wide U smile like reference
        draw.arc(
            [head_cx - 34 * s, head_cy + 2 * s, head_cx + 34 * s, head_cy + 50 * s],
            start=25,
            end=155,
            fill=INK,
            width=max(5, int(6 * s)),
        )


def draw_props(draw: ImageDraw.ImageDraw, beat: Beat, phase: float) -> None:
    if beat.pose == "sad":
        # looming AI block
        x, y = 780, 980
        draw.rounded_rectangle([x - 70, y - 100, x + 70, y], outline=DANGER, width=5, radius=12)
        draw.ellipse([x - 18, y - 130, x + 18, y - 95], outline=DANGER, width=4)
        draw.ellipse([x - 28, y - 70, x - 8, y - 50], fill=DANGER)
        draw.ellipse([x + 8, y - 70, x + 28, y - 50], fill=DANGER)
    elif beat.pose == "celebrate" and beat.start < 5:
        # year bars
        for i, lab in enumerate(["+15", "+20"]):
            x = 200 + i * 160
            hgt = 100 + i * 50
            draw.rectangle([x, 1280 - hgt, x + 70, 1280], outline=ACCENT, width=4)
            bb = draw.textbbox((0, 0), lab, font=font(28, True))
            draw.text((x + 5, 1280 - hgt - 40), lab, fill=ACCENT, font=font(28, True))
    elif beat.pose == "lead":
        for i in range(3):
            bx = 160 + i * 280
            draw.rectangle([bx, 1180, bx + 100, 1320], outline=WARM, width=4)
            for r in range(2):
                for c in range(2):
                    wx = bx + 18 + c * 40
                    wy = 1200 + r * 45
                    draw.rectangle([wx, wy, wx + 22, wy + 22], outline=WARM, width=2)
    elif beat.pose == "work":
        tools = ["IA", "Ventas", "Ops"]
        for i, name in enumerate(tools):
            tx = 780
            ty = 980 + i * 90
            draw.rounded_rectangle([tx - 90, ty - 28, tx + 90, ty + 28], outline=ACCENT, width=3, radius=14)
            bb = draw.textbbox((0, 0), name, font=font(26, True))
            tw = bb[2] - bb[0]
            draw.text((tx - tw / 2, ty - 14), name, fill=ACCENT, font=font(26, True))
            draw.line([(580, 1100), (tx - 90, ty)], fill=SOFT, width=3)
    elif beat.pose == "point":
        labels = ["Ética", "Empatía", "Criterio"]
        for i, lab in enumerate(labels):
            ang = -0.9 + i * 0.9
            tx = 540 + math.cos(ang) * 0
            ty = 900 + i * 70
            x = 200 if i % 2 == 0 else 700
            draw.text((x, ty), "★ " + lab, fill=WARM, font=font(34, True))


def draw_title(draw: ImageDraw.ImageDraw, title: str, fade: float) -> None:
    f = font(42, True)
    bb = draw.textbbox((0, 0), title, font=f)
    tw = bb[2] - bb[0]
    x = (W - tw) / 2
    y = 160
    if fade > 0.1:
        draw.text((x, y), title, fill=WHITE, font=f)
        draw.line([x, y + 55, x + tw * ease(fade), y + 55], fill=ACCENT, width=5)


def draw_subtitles(draw: ImageDraw.ImageDraw, text: str, t_in_beat: float) -> None:
    """TikTok-style centered captions lower-middle."""
    lines = text.split("\n")
    f = font(48, True)
    # measure
    line_h = 64
    max_w = 0
    bbs = []
    for line in lines:
        bb = draw.textbbox((0, 0), line, font=f)
        bbs.append(bb)
        max_w = max(max_w, bb[2] - bb[0])
    pad_x, pad_y = 28, 18
    box_w = max_w + pad_x * 2
    box_h = len(lines) * line_h + pad_y * 2
    bx = (W - box_w) / 2
    by = 1480
    # semi-transparent via dark rounded rect
    draw.rounded_rectangle(
        [bx, by, bx + box_w, by + box_h],
        fill=(10, 10, 14),
        outline=ACCENT,
        width=3,
        radius=18,
    )
    for i, line in enumerate(lines):
        bb = bbs[i]
        lw = bb[2] - bb[0]
        # punch-in: scale via slight offset
        pop = 1.0 + 0.04 * max(0, 1 - t_in_beat * 4) if t_in_beat < 0.25 else 1.0
        draw.text(
            ((W - lw) / 2, by + pad_y + i * line_h + 4),
            line,
            fill=WHITE,
            font=f,
        )


def current_beat(t: float) -> Beat:
    for b in BEATS:
        if b.start <= t < b.end:
            return b
    return BEATS[-1]


def render_frame(t: float) -> Image.Image:
    img = Image.new("RGB", (W, H))
    beat = current_beat(t)
    local = t - beat.start
    fade = ease(min(1.0, local / 0.35))
    phase = t * 0.9

    gradient_bg(img, beat.mood, t)
    draw = ImageDraw.Draw(img)
    draw_title(draw, beat.title, fade)
    draw_props(draw, beat, phase)
    draw_happy_stickman(draw, W / 2, 1280, scale=1.55, pose=beat.pose, phase=phase)

    # progress bar top
    pw = int((W - 80) * (t / DURATION))
    draw.rounded_rectangle([40, 40, W - 40, 52], fill=(40, 50, 65), radius=6)
    if pw > 0:
        draw.rounded_rectangle([40, 40, 40 + pw, 52], fill=ACCENT, radius=6)

    draw_subtitles(draw, beat.subtitle, local)
    return img


async def make_voice() -> float:
    import edge_tts

    OUTPUT.mkdir(parents=True, exist_ok=True)
    # Slightly faster for 30s fit
    communicate = edge_tts.Communicate(NARRATION, voice="es-ES-AlvaroNeural", rate="+15%")
    await communicate.save(str(AUDIO_VOICE))
    probe = subprocess.run(
        [
            "ffprobe",
            "-v",
            "error",
            "-show_entries",
            "format=duration",
            "-of",
            "default=noprint_wrappers=1:nokey=1",
            str(AUDIO_VOICE),
        ],
        capture_output=True,
        text=True,
        check=True,
    )
    return float(probe.stdout.strip())


def mix_audio(voice_dur: float) -> None:
    """Mix voice + background music, pad/trim to exactly 30s."""
    # Lower music under voice, fade out at end
    filter_complex = (
        f"[1:a]atrim=0:{DURATION},afade=t=out:st=27:d=3,volume=0.22[bg];"
        f"[0:a]atrim=0:{DURATION},apad=whole_dur={DURATION},volume=1.15[vc];"
        f"[vc][bg]amix=inputs=2:duration=first:dropout_transition=0[a]"
    )
    subprocess.run(
        [
            "ffmpeg",
            "-y",
            "-i",
            str(AUDIO_VOICE),
            "-i",
            str(AUDIO_MUSIC),
            "-filter_complex",
            filter_complex,
            "-map",
            "[a]",
            "-t",
            str(DURATION),
            "-c:a",
            "mp3",
            "-b:a",
            "192k",
            str(AUDIO_MIX),
        ],
        check=True,
        capture_output=True,
    )


def render_frames() -> int:
    if FRAMES.exists():
        shutil.rmtree(FRAMES)
    FRAMES.mkdir(parents=True)
    n = int(DURATION * FPS)
    for i in range(n):
        t = i / FPS
        img = render_frame(t)
        img.save(FRAMES / f"frame_{i:05d}.png")
        if i % 60 == 0:
            print(f"  frame {i}/{n}", flush=True)
    return n


def encode(n: int) -> None:
    subprocess.run(
        [
            "ffmpeg",
            "-y",
            "-framerate",
            str(FPS),
            "-i",
            str(FRAMES / "frame_%05d.png"),
            "-c:v",
            "libx264",
            "-pix_fmt",
            "yuv420p",
            "-crf",
            "18",
            "-preset",
            "medium",
            str(VIDEO_SILENT),
        ],
        check=True,
        capture_output=True,
    )
    subprocess.run(
        [
            "ffmpeg",
            "-y",
            "-i",
            str(VIDEO_SILENT),
            "-i",
            str(AUDIO_MIX),
            "-c:v",
            "copy",
            "-c:a",
            "aac",
            "-b:a",
            "192k",
            "-shortest",
            "-t",
            str(DURATION),
            str(VIDEO_FINAL),
        ],
        check=True,
        capture_output=True,
    )
    ARTIFACT.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(VIDEO_FINAL, ARTIFACT)
    # preview stills
    prev = Path("/opt/cursor/artifacts/tiktok_previews")
    prev.mkdir(parents=True, exist_ok=True)
    for sec in [0, 5, 12, 18, 25, 29]:
        idx = int(sec * FPS)
        shutil.copy2(FRAMES / f"frame_{idx:05d}.png", prev / f"t{sec:02d}.png")
    print(f"OK: {VIDEO_FINAL} ({n} frames)")


def main() -> None:
    print("1/4 Voiceover…")
    vd = asyncio.run(make_voice())
    print(f"   voice {vd:.1f}s")
    print("2/4 Mix music…")
    mix_audio(vd)
    print("3/4 Render frames…")
    n = render_frames()
    print("4/4 Encode…")
    encode(n)


if __name__ == "__main__":
    main()
