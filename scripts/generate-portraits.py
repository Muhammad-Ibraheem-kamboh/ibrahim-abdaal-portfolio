from PIL import Image, ImageFilter, ImageEnhance, ImageOps, ImageDraw
import math
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "public" / "images" / "portraits" / "ibraheem-techforall.webp"
OUT_DIR = ROOT / "public" / "images" / "portraits"


def build_portraits():
    img = Image.open(SRC).convert("RGBA")
    w, h = img.size
    px = img.load()

    # Sample top-left and top-right corner background colors
    samples = [px[8, 8], px[w - 9, 8], px[8, h // 3], px[w - 9, h // 3]]
    bg_r = sum(s[0] for s in samples) / len(samples)
    bg_g = sum(s[1] for s in samples) / len(samples)
    bg_b = sum(s[2] for s in samples) / len(samples)

    # Create alpha mask targeting the saturated blue backdrop
    alpha = Image.new("L", (w, h), 255)
    apx = alpha.load()

    for y in range(h):
        for x in range(w):
            r, g, b, _ = px[x, y]
            # Distance to sampled backdrop blue
            dist = math.sqrt((r - bg_r) ** 2 + (g - bg_g) ** 2 + (b - bg_b) ** 2)
            # Strong blue dominance indicator (blazer is teal G>=R & lower B, shirt is R~G~B)
            blue_excess = b - max(r, g * 0.92)
            if dist < 58 and blue_excess > 30:
                apx[x, y] = 0
            elif dist < 96 and blue_excess > 18:
                # Smooth ramp
                t = max(0.0, min(1.0, (dist - 58) / 38.0))
                apx[x, y] = int(t * 255)
            else:
                apx[x, y] = 255

    # Flood fill connectedness check isn't needed for interior pockets unless shirt/eye has blue,
    # ensure eyes/face center bounding box keep solid 255 alpha
    for y in range(int(h * 0.16), int(h * 0.56)):
        for x in range(int(w * 0.28), int(w * 0.64)):
            r, g, b, _ = px[x, y]
            if (b - max(r, g)) < 35:
                apx[x, y] = 255

    # Gentle 1px erosion + feather to eliminate bright blue edge halo cleanly
    alpha = alpha.filter(ImageFilter.MinFilter(3))
    alpha = alpha.filter(ImageFilter.GaussianBlur(radius=0.75))

    # Despill edges where alpha < 250 and fade bottom 8% smoothly
    builder = Image.new("RGBA", (w, h))
    bpx = builder.load()
    apx = alpha.load()

    fade_start = int(h * 0.88)
    for y in range(h):
        bottom_factor = 1.0
        if y >= fade_start:
            bottom_factor = max(0.0, 1.0 - (y - fade_start) / max(1, (h - fade_start)))
        for x in range(w):
            r, g, b, _ = px[x, y]
            a = apx[x, y]
            # Strong cyan/blue fringe suppression on perimeter & semi-transparent edge pixels
            if a < 250 and b > max(r, g):
                cap = min(r, g) if y < int(h * 0.42) else max(r, g)
                b = int(cap * 0.92 + b * 0.08)
                g = min(g, int(r * 1.08 + 18)) if y < int(h * 0.45) else g
            final_a = int(a * bottom_factor)
            bpx[x, y] = (r, g, b, final_a)

    # Subtle editorial contrast and crispness for builder layer
    rgb_only = ImageEnhance.Contrast(builder.convert("RGB")).enhance(1.05)
    rgb_only = ImageEnhance.Color(rgb_only).enhance(0.95)
    r_c, g_c, b_c = rgb_only.split()
    _, _, _, a_c = builder.split()
    builder_clean = Image.merge("RGBA", (r_c, g_c, b_c, a_c))

    # Resize to consistent 840x960 frame with slight top headroom
    target_w, target_h = 840, 960
    builder_resized = Image.new("RGBA", (target_w, target_h), (0, 0, 0, 0))
    scaled_w = 800
    scaled_h = int(h * (scaled_w / w))
    resized = builder_clean.resize((scaled_w, scaled_h), Image.Resampling.LANCZOS)
    paste_x = (target_w - scaled_w) // 2
    paste_y = target_h - scaled_h
    if paste_y < 24:
        paste_y = 24
    builder_resized.paste(resized, (paste_x, paste_y), resized)
    builder_resized.save(OUT_DIR / "hero-builder.png", optimize=True)

    # Build pixel-aligned Mathematical Blueprint / Vector Etching layers (light + dark)
    gray = builder_resized.convert("L")
    alpha_final = builder_resized.split()[3]

    # Edge detection + multi-scale line art
    edges_fine = gray.filter(ImageFilter.FIND_EDGES)
    edges_blur = gray.filter(ImageFilter.GaussianBlur(1.4)).filter(ImageFilter.FIND_EDGES)

    # Blend tonal posterization + contour lines for architectural engraving feel
    poster = ImageOps.posterize(gray, 3)

    def make_math_variant(ink_rgb, accent_rgb, grid_rgb):
        out = Image.new("RGBA", (target_w, target_h), (0, 0, 0, 0))
        opx = out.load()
        ef = edges_fine.load()
        eb = edges_blur.load()
        gp = gray.load()
        pp = poster.load()
        ap = alpha_final.load()

        for y in range(target_h):
            for x in range(target_w):
                a = ap[x, y]
                if a < 10:
                    continue
                edge_val = min(255, int(ef[x, y] * 1.45 + eb[x, y] * 0.75))
                tone = gp[x, y]

                # Blueprint grid inside silhouette
                on_grid = (x % 28 == 0) or (y % 28 == 0)
                # Diagonal architectural hatch for dark shadows
                in_shadow = tone < 105
                in_mid = 105 <= tone < 170
                hatch_a = ((x + y) % 7 == 0) and in_shadow
                hatch_b = ((x - y) % 11 == 0) and in_mid

                if edge_val > 52:
                    # Strong contour vector stroke
                    strength = min(1.0, (edge_val - 40) / 140.0)
                    col = accent_rgb if edge_val > 115 else ink_rgb
                    opx[x, y] = (col[0], col[1], col[2], int(a * min(1.0, 0.35 + strength * 0.65)))
                elif hatch_a or hatch_b:
                    opx[x, y] = (ink_rgb[0], ink_rgb[1], ink_rgb[2], int(a * 0.42))
                elif on_grid:
                    opx[x, y] = (grid_rgb[0], grid_rgb[1], grid_rgb[2], int(a * 0.28))
                else:
                    # Light translucent architectural fill matching stepped tone
                    step_alpha = int((255 - pp[x, y]) * 0.14)
                    opx[x, y] = (grid_rgb[0], grid_rgb[1], grid_rgb[2], int(a * (step_alpha / 255.0)))

        # Overlay subtle geometric mathematical construction arcs (aligned to portrait geometry)
        draw = ImageDraw.Draw(out)
        cx, cy = target_w // 2 - 12, int(target_h * 0.35)
        for radius, col in [(155, (*accent_rgb, 95)), (225, (*grid_rgb, 65)), (305, (*grid_rgb, 40))]:
            draw.ellipse([cx - radius, cy - radius, cx + radius, cy + radius], outline=col, width=1)
        # Axis crosshairs & Golden ratio chord
        draw.line([(cx - 330, cy), (cx + 330, cy)], fill=(*grid_rgb, 48), width=1)
        draw.line([(cx, 30), (cx, target_h - 30)], fill=(*accent_rgb, 58), width=1)
        return out

    math_light = make_math_variant(
        ink_rgb=(15, 23, 42),
        accent_rgb=(0, 82, 255),
        grid_rgb=(71, 85, 105),
    )
    math_light.save(OUT_DIR / "hero-math-light.png", optimize=True)

    math_dark = make_math_variant(
        ink_rgb=(226, 232, 240),
        accent_rgb=(56, 189, 248),
        grid_rgb=(148, 163, 184),
    )
    math_dark.save(OUT_DIR / "hero-math-dark.png", optimize=True)
    print("Generated hero-builder.png, hero-math-light.png, hero-math-dark.png")


if __name__ == "__main__":
    build_portraits()
