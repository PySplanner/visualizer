# This is almost completely vibecoded lol

import numpy as np
from PIL import Image
import colorsys
import os

def oklch_to_rgb(l, c, h):
    """Converts OKLCH color coordinates to sRGB (0-255 integer array)."""
    h_rad = np.radians(h)
    L = l
    a = c * np.cos(h_rad)
    b = c * np.sin(h_rad)

    # OKLab to Linear sRGB matrix transformation
    l_ = L + 0.3963377774 * a + 0.2158037573 * b
    m_ = L - 0.1055613458 * a - 0.0638541728 * b
    s_ = L - 0.0894841775 * a - 1.2914855480 * b

    l_3 = l_ ** 3
    m_3 = m_ ** 3
    s_3 = s_ ** 3

    r_lin = +4.0767416621 * l_3 - 3.3077115913 * m_3 + 0.2309699292 * s_3
    g_lin = -1.2684380046 * l_3 + 2.6097574011 * m_3 - 0.3413193965 * s_3
    b_lin = -0.0041960863 * l_3 - 0.7034186147 * m_3 + 1.7076147010 * s_3

    # Linear sRGB to sRGB gamma correction
    def lin_to_srgb(v):
        v = np.clip(v, 0.0, 1.0)
        return np.where(
            v <= 0.0031308,
            v * 12.92,
            1.055 * (v ** (1.0 / 2.4)) - 0.055
        )

    r = lin_to_srgb(r_lin)
    g = lin_to_srgb(g_lin)
    b = lin_to_srgb(b_lin)

    return np.clip(np.round(np.array([r, g, b]) * 255), 0, 255).astype(int)

def hsl_to_rgb(h_deg, s_pct, l_pct):
    # Normalize inputs to 0.0 - 1.0
    h = h_deg / 360.0
    s = s_pct / 100.0
    l = l_pct / 100.0
    
    # Convert using standard library
    r_float, g_float, b_float = colorsys.hls_to_rgb(h, l, s)
    
    # Scale to 0-255 integers
    r = round(r_float * 255)
    g = round(g_float * 255)
    b = round(b_float * 255)
    
    return r, g, b

# 1. Define your target OKLCH colors
# Blackish (Dark/Background pixels, lum ~ 0)
#bg_rgb = hsl_to_rgb(256, 80, 27)
bg_rgb = hsl_to_rgb(49, 68, 43)
# Whiteish (Light/Foreground pixels, lum ~ 1)
accent_rgb = oklch_to_rgb(0.205, 0.0, 0.0)

def apply_canvas_duotone(image_path, output_path):
    # Open image and ensure RGBA channels are supported
    img = Image.open(image_path).convert("RGBA")
    arr = np.array(img, dtype=np.float32)

    r = arr[:, :, 0]
    g = arr[:, :, 1]
    b = arr[:, :, 2]

    # Calculate standard luminance mapping (0.0 to 1.0)
    lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255.0

    # Apply canvas duotone interpolation formula
    new_r = bg_rgb[0] + lum * (accent_rgb[0] - bg_rgb[0])
    new_g = bg_rgb[1] + lum * (accent_rgb[1] - bg_rgb[1])
    new_b = bg_rgb[2] + lum * (accent_rgb[2] - bg_rgb[2])

    arr[:, :, 0] = np.clip(new_r, 0, 255)
    arr[:, :, 1] = np.clip(new_g, 0, 255)
    arr[:, :, 2] = np.clip(new_b, 0, 255)
    # Alpha channel remains preserved

    # Save output image
    result_img = Image.fromarray(np.uint8(arr))
    result_img.save(output_path)
    print(f"Success! Duotone image saved to: {output_path}")

if __name__ == "__main__":
    os.chdir(os.path.dirname(os.path.abspath(__file__)))
    apply_canvas_duotone("old.png", "bioglow-founders-wireframe.png")