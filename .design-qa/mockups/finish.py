# finish.py <in> <out> name... : denoise everything except the screens, dither, save WebP
import sys, os, cv2, numpy as np
from concurrent.futures import ThreadPoolExecutor
src, out, names = sys.argv[1], sys.argv[2], sys.argv[3:]; os.makedirs(out, exist_ok=True)
def one(n):
    im = cv2.imread(f"{src}/{n}.png"); m = cv2.imread(f"{src}/mask/{n}.png", 0)
    if im.std() < 8 or not m.any(): raise SystemExit(f"{n}: blank render, the GPU dropped it; run render.mjs for it again")
    dn = cv2.fastNlMeansDenoisingColored(im, None, 9, 9, 7, 21)
    a = cv2.GaussianBlur(cv2.dilate(m, np.ones((3,3))), (0,0), 1.0)[..., None] / 255.0
    r = im * a + dn * (1 - a) + np.random.default_rng(1).normal(0, .9, im.shape[:2])[..., None] * (1 - a)  # fine grain stops gradient banding
    from PIL import Image
    Image.fromarray(np.clip(r, 0, 255).astype("uint8")[..., ::-1]).save(f"{out}/{n}.webp", quality=84, method=6); return n, os.path.getsize(f"{out}/{n}.webp") // 1024
cv2.setNumThreads(3)
for x in ThreadPoolExecutor(3).map(one, names): print(*x, "KB")
