import cv2, numpy as np
def make_lut(black=4, white=250, gamma=0.84, contrast=0.16):
    x = np.arange(256, dtype=np.float32)
    y = np.clip((x - black) / (white - black), 0, 1) ** gamma
    s = y - contrast * np.sin(2 * np.pi * y) / (2 * np.pi)  # gentle S-curve
    return np.clip(s * 255 + .5, 0, 255).astype(np.uint8)
LUT = make_lut()
WB = np.array([0.985, 1.0, 1.03], np.float32)  # BGR gains: a little warmer, whites less blue
def grade(bgr, sat=1.18, sharpen=0.55):
    f = bgr.astype(np.float32) * WB
    f = cv2.LUT(np.clip(f, 0, 255).astype(np.uint8), LUT).astype(np.float32)
    l = f @ np.array([0.114, 0.587, 0.299], np.float32)
    f = l[..., None] + (f - l[..., None]) * sat
    if sharpen:
        bl = cv2.GaussianBlur(f, (0, 0), 1.6)
        f = f + (f - bl) * sharpen
    return np.clip(f + .5, 0, 255).astype(np.uint8)
