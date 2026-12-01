from pathlib import Path
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
IMG_DIR = ROOT / "public" / "images"
IMG_DIR.mkdir(parents=True, exist_ok=True)


def draw_clean_chart_plate(filename: str, line_rgb: tuple[int, int, int], curve_points: list[tuple[int, int]]):
    """Minimal geometric grid & curve visualization with zero baked text (unslop compliant)."""
    w, h = 1200, 630
    bg = (250, 250, 250)
    grid = (229, 229, 229)
    axis = (163, 163, 163)
    muted_series = (180, 185, 195)

    img = Image.new("RGB", (w, h), bg)
    draw = ImageDraw.Draw(img)

    margin_x, margin_y = 96, 84
    plot_w, plot_h = w - margin_x * 2, h - margin_y * 2

    for step in range(0, 7):
        y = margin_y + int((plot_h / 6) * step)
        draw.line([(margin_x, y), (w - margin_x, y)], fill=grid, width=2)
    for step in range(0, 11):
        x = margin_x + int((plot_w / 10) * step)
        draw.line([(x, margin_y), (x, h - margin_y)], fill=grid, width=2)

    draw.line([(margin_x, margin_y), (margin_x, h - margin_y)], fill=axis, width=3)
    draw.line([(margin_x, h - margin_y), (w - margin_x, h - margin_y)], fill=axis, width=3)

    baseline_pts = [(margin_x + int((plot_w / 5) * i), h - margin_y - [40, 70, 105, 130, 155, 195][i]) for i in range(6)]
    draw.line(baseline_pts, fill=muted_series, width=4)
    for px, py in baseline_pts:
        draw.ellipse([(px - 5, py - 5), (px + 5, py + 5)], fill=muted_series)

    scaled = [
        (margin_x + int((x / 100) * plot_w), h - margin_y - int((y / 100) * (plot_h - 40)))
        for x, y in curve_points
    ]
    draw.line(scaled, fill=line_rgb, width=6)
    for px, py in scaled:
        draw.ellipse([(px - 8, py - 8), (px + 8, py + 8)], fill=bg, outline=line_rgb, width=4)

    img.save(IMG_DIR / filename, "WEBP", quality=90)


def main():
    draw_clean_chart_plate("og-default.webp", (22, 163, 74), [(0, 12), (20, 22), (40, 35), (60, 56), (80, 76), (100, 94)])
    draw_clean_chart_plate("cover-software-ai.webp", (22, 163, 74), [(0, 15), (20, 28), (40, 40), (60, 65), (80, 82), (100, 96)])
    draw_clean_chart_plate("cover-cloud-devops.webp", (23, 23, 23), [(0, 20), (20, 30), (40, 48), (60, 58), (80, 74), (100, 88)])
    draw_clean_chart_plate("cover-cyber-networking.webp", (21, 128, 61), [(0, 18), (20, 34), (40, 42), (60, 62), (80, 79), (100, 91)])
    draw_clean_chart_plate("cover-data-powerbi.webp", (29, 78, 216), [(0, 14), (20, 26), (40, 44), (60, 60), (80, 73), (100, 87)])
    draw_clean_chart_plate("cover-remote-platforms.webp", (15, 118, 110), [(0, 22), (20, 31), (40, 45), (60, 64), (80, 80), (100, 92)])
    print("Generated clean minimal chart plates (no baked text).")


if __name__ == "__main__":
    main()
