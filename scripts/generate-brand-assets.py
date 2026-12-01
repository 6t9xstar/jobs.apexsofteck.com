from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
PUBLIC = ROOT / "public"
FAV_DIR = PUBLIC / "favicon-logo"
IMG_DIR = PUBLIC / "images"
IMG_DIR.mkdir(parents=True, exist_ok=True)


def make_icons():
    src_logo = FAV_DIR / "Apex Software Technologies.png"
    src_fav = FAV_DIR / "favicon-ApexSofteck.jpeg"

    if src_logo.exists():
        img = Image.open(src_logo).convert("RGBA")
        # Create crisp webp navbar logo (height 96px)
        ratio = 96 / img.height
        nav_logo = img.resize((max(1, int(img.width * ratio)), 96), Image.Resampling.LANCZOS)
        nav_logo.save(FAV_DIR / "logo.webp", "WEBP", quality=88)

    base = Image.open(src_fav).convert("RGBA") if src_fav.exists() else Image.new("RGBA", (512, 512), (7, 11, 20, 255))
    for size, name in [(180, "apple-touch-icon.png"), (192, "icon-192.png"), (512, "icon-512.png")]:
        resized = base.resize((size, size), Image.Resampling.LANCZOS)
        resized.save(FAV_DIR / name, "PNG", optimize=True)


def draw_editorial_cover(filename: str, badge: str, headline: str, subline: str, accent_rgb: tuple[int, int, int]):
    w, h = 1200, 630
    img = Image.new("RGB", (w, h), (7, 11, 20))
    draw = ImageDraw.Draw(img)

    # Subtle grid & radial accent bars
    for x in range(0, w, 60):
        draw.line([(x, 0), (x, h)], fill=(18, 28, 48), width=1)
    for y in range(0, h, 60):
        draw.line([(0, y), (w, y)], fill=(18, 28, 48), width=1)

    draw.rounded_rectangle([(48, 48), (w - 48, h - 48)], radius=28, fill=(11, 18, 32), outline=accent_rgb, width=3)
    draw.rectangle([(48, 48), (64, h - 48)], fill=accent_rgb)

    try:
        font_lg = ImageFont.truetype("C:/Windows/Fonts/segoeui.ttf", 48)
        font_sm = ImageFont.truetype("C:/Windows/Fonts/segoeui.ttf", 26)
        font_xs = ImageFont.truetype("C:/Windows/Fonts/segoeuib.ttf", 20)
    except Exception:
        font_lg = ImageFont.load_default()
        font_sm = ImageFont.load_default()
        font_xs = ImageFont.load_default()

    draw.rounded_rectangle([(96, 98), (96 + len(badge) * 14 + 44, 146)], radius=10, fill=accent_rgb)
    draw.text((118, 110), badge, fill=(6, 10, 18), font=font_xs)

    # Word wrap headline
    words = headline.split()
    lines, cur = [], ""
    for word in words:
        test = (cur + " " + word).strip()
        if len(test) > 34 and cur:
            lines.append(cur)
            cur = word
        else:
            cur = test
    if cur:
        lines.append(cur)

    y_pos = 190
    for line in lines[:3]:
        draw.text((96, y_pos), line, fill=(241, 245, 249), font=font_lg)
        y_pos += 64

    draw.text((96, 430), subline[:72], fill=(148, 163, 184), font=font_sm)
    draw.text((96, 515), "jobs.apexsofteck.com  •  Apex Software Technology", fill=accent_rgb, font=font_xs)

    img.save(IMG_DIR / filename, "WEBP", quality=86)


def main():
    make_icons()
    covers = [
        ("og-default.webp", "GLOBAL IT CAREERS", "Worldwide IT Jobs, GitHub Skills & Tech Platforms", "12 IT Disciplines • Live Job Feeds • Developer Roadmaps • Certifications", (56, 189, 248)),
        ("cover-software-ai.webp", "SWE & AI / ML", "Software Engineering, AI Agents & MLOps Hiring Guide", "Live remote & hybrid openings, PyTorch/TypeScript roadmaps & top GitHub repos", (16, 185, 129)),
        ("cover-cloud-devops.webp", "CLOUD & DEVOPS", "Cloud Architecture, Kubernetes & SRE Global Demand", "AWS, Azure, GCP, Cloudflare Workers, Terraform & CKA/CKS labs", (59, 130, 246)),
        ("cover-cyber-networking.webp", "CYBER & NETWORKING", "Cybersecurity, Ethical Hacking & Linux SysAdmin Careers", "RHCSA, CCNA, Security+, OSCP & 482 Ultimate IT Toolbox labs", (245, 158, 11)),
        ("cover-data-powerbi.webp", "DATA & POWER BI", "Data Engineering, Analytics & Executive Power BI Roles", "BigQuery, dbt, Snowflake, DAX financial intelligence & interview repos", (168, 85, 247)),
        ("cover-remote-platforms.webp", "GLOBAL PLATFORMS", "30+ Verified Worldwide IT Job Boards & Direct Hiring Hubs", "North America, Europe Visa Sponsors, APAC, MENA & Work-From-Anywhere", (14, 165, 233)),
    ]
    for c in covers:
        draw_editorial_cover(*c)
    print("Generated brand icons and editorial WebP covers.")


if __name__ == "__main__":
    main()
