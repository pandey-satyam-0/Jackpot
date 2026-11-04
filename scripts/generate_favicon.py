import math
import os
from PIL import Image, ImageDraw, ImageFont

def create_favicon(size=512):
    img = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    scale = size / 512.0

    def s(val):
        return val * scale

    # Outer drop shadow
    draw.ellipse([s(16), s(22), s(496), s(502)], fill=(0, 0, 0, 90))

    # Outer Gold Bezel
    draw.ellipse([s(16), s(16), s(496), s(496)], fill=(248, 206, 91, 255), outline=(142, 84, 5, 255), width=int(s(6)))
    # Dark Rim
    draw.ellipse([s(38), s(38), s(474), s(474)], fill=(58, 29, 0, 255))
    # Inner Gold Rim
    draw.ellipse([s(46), s(46), s(466), s(466)], fill=(216, 151, 33, 255))

    # Golden Beads
    num_beads = 16
    for i in range(num_beads):
        ang = i * (2 * math.pi / num_beads)
        br = s(215)
        bx = s(256) + br * math.cos(ang)
        by = s(256) + br * math.sin(ang)
        rw = s(6)
        draw.ellipse([bx - rw, by - rw, bx + rw, by + rw], fill=(255, 248, 200, 255))

    # Center Velvet Casino Red Circle
    draw.ellipse([s(64), s(64), s(448), s(448)], fill=(160, 14, 14, 255), outline=(245, 183, 46, 255), width=int(s(5)))

    # Upper Gloss Highlight Arc
    draw.pieslice([s(70), s(70), s(442), s(442)], start=190, end=350, fill=(255, 255, 255, 35))

    # Crown on Top Center
    crown_pts = [
        (s(180), s(185)),
        (s(205), s(145)),
        (s(235), s(170)),
        (s(256), s(125)),
        (s(277), s(170)),
        (s(307), s(145)),
        (s(332), s(185))
    ]
    draw.polygon(crown_pts, fill=(255, 225, 100, 255), outline=(110, 60, 2, 255))
    # Crown jewels
    draw.ellipse([s(201), s(141), s(209), s(149)], fill=(255, 255, 255, 255))
    draw.ellipse([s(251), s(120), s(261), s(130)], fill=(56, 239, 125, 255))
    draw.ellipse([s(303), s(141), s(311), s(149)], fill=(255, 255, 255, 255))

    # Helper function to draw a 7 digit
    def draw_seven(ox, oy, w, h, thickness):
        # Shadow
        sh_pts = [
            (ox + s(4), oy + s(4)),
            (ox + w + s(4), oy + s(4)),
            (ox + w * 0.45 + s(4), oy + h + s(4)),
            (ox + w * 0.45 - thickness + s(4), oy + h + s(4)),
            (ox + w * 0.45 + s(4), oy + thickness + s(4)),
            (ox + s(4), oy + thickness + s(4))
        ]
        draw.polygon(sh_pts, fill=(35, 3, 3, 230))

        # Golden Body
        body_pts = [
            (ox, oy),
            (ox + w, oy),
            (ox + w * 0.45, oy + h),
            (ox + w * 0.45 - thickness, oy + h),
            (ox + w * 0.45, oy + thickness),
            (ox, oy + thickness)
        ]
        draw.polygon(body_pts, fill=(255, 215, 60, 255), outline=(120, 65, 3, 255))

        # Inner Bright Highlight
        hl_pts = [
            (ox + s(4), oy + s(3)),
            (ox + w - s(6), oy + s(3)),
            (ox + w * 0.45 - s(2), oy + h - s(10)),
            (ox + w * 0.45 - thickness + s(4), oy + h - s(10)),
            (ox + w * 0.45 - s(2), oy + thickness - s(2)),
            (ox + s(4), oy + thickness - s(2))
        ]
        draw.polygon(hl_pts, fill=(255, 255, 220, 180))

    # Left '7'
    draw_seven(s(135), s(215), s(85), s(170), s(22))
    # Right '7'
    draw_seven(s(290), s(215), s(85), s(170), s(22))
    # Center Hero '7'
    draw_seven(s(205), s(195), s(105), s(205), s(26))

    # Sparkling Star
    star_x = s(340)
    star_y = s(210)
    st = s(16)
    draw.polygon([
        (star_x, star_y - st),
        (star_x + s(4), star_y - s(4)),
        (star_x + st, star_y),
        (star_x + s(4), star_y + s(4)),
        (star_x, star_y + st),
        (star_x - s(4), star_y + s(4)),
        (star_x - st, star_y),
        (star_x - s(4), star_y - s(4))
    ], fill=(255, 255, 255, 255))

    return img

if __name__ == '__main__':
    os.makedirs('assets', exist_ok=True)
    
    # 1. 512x512 High-Res PNG
    img512 = create_favicon(512)
    img512.save('assets/icon-512.png', 'PNG')
    img512.save('assets/apple-touch-icon.png', 'PNG')
    
    # 2. 192x192 PNG (PWA / Android standard)
    img192 = img512.resize((192, 192), Image.Resampling.LANCZOS)
    img192.save('assets/icon-192.png', 'PNG')
    
    # 3. 64x64 PNG
    img64 = img512.resize((64, 64), Image.Resampling.LANCZOS)
    img64.save('assets/favicon.png', 'PNG')
    
    # 4. Multi-res favicon.ico (16, 32, 48, 64)
    img16 = img512.resize((16, 16), Image.Resampling.LANCZOS)
    img32 = img512.resize((32, 32), Image.Resampling.LANCZOS)
    img48 = img512.resize((48, 48), Image.Resampling.LANCZOS)
    
    img32.save('favicon.ico', format='ICO', sizes=[(16, 16), (32, 32), (48, 48), (64, 64)])
    img32.save('assets/favicon.ico', format='ICO', sizes=[(16, 16), (32, 32), (48, 48), (64, 64)])
    
    print("Favicons generated successfully!")
