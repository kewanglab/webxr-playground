"""Offline texture bakes for Tidal Archive. Run with Python, NumPy, Pillow and SciPy.
All textures are generated from scratch. No Python dependency at app runtime.
"""
from pathlib import Path

import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter, map_coordinates

OUT = Path(__file__).resolve().parents[1] / "public/assets/tidal"
OUT.mkdir(exist_ok=True, parents=True)
PI = np.pi


def noise(x, y, seed):
    table = np.random.default_rng(seed).standard_normal((256, 256)).astype("f")
    return map_coordinates(table, [y, x], order=3, mode="grid-wrap")


def smooth(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def mix(a, b, weight):
    return a + (np.array(b, dtype="f") - a) * weight[..., None]


def bake(rgb, name):
    rgb += np.random.default_rng(120).normal(0, 1.2, rgb.shape[:2])[..., None]
    pixels = np.clip(rgb, 0, 255).astype("uint8")
    Image.fromarray(pixels).save(OUT / (name + ".webp"), quality=94, method=6)


def water():
    # Equirectangular directions for Three's SphereGeometry. Use world direction
    # throughout so the texture wraps cleanly and the zenith has no pinching.
    y, x = np.mgrid[0:1024, 0:2048].astype("f")
    phi, theta = (x + .5) * PI / 1024, (y + .5) * PI / 1024
    x, y, z = -np.cos(phi) * np.sin(theta), np.cos(theta), np.sin(phi) * np.sin(theta)
    # Direction of the reef opening and tangent coordinates on its sky dome.
    az, el = .71, .72
    side = x*np.cos(az) - z*np.sin(az)
    front = -z*np.cos(az) - x*np.sin(az)
    up = y*np.cos(el) - front*np.sin(el)
    sun = y*np.sin(el) + front*np.cos(el)
    cone = np.exp((sun - 1)*3.6)
    # Patchy light transmitted through the wave surface.
    depth = np.maximum(.08, y)
    u, v = 3*x/depth, 3*z/depth
    a = noise(u, v, 4)
    b = noise(2.6*u+a, 2.6*v, 5)
    c = noise(8*u + a + b*.5, 8*v + b, 6)
    d = noise(21*u+b, 21*v+c*.8, 7)
    ripples = .48*a + .35*b + .28*c + .18*d
    crest = np.exp(-np.abs(c+.4*b+.22*d)*4)
    surface = smooth(.28, .78, y + .046*ripples)
    # Angular noise, integrated along the incident direction, gives shafts
    # that converge on the same aperture regardless of viewing direction.
    f = np.arctan2(side, -up)
    beams = np.zeros_like(x)
    for freq, amp in [(7, .45), (18, .32), (55, .20), (123, .12)]:
        beams += amp*noise(freq*np.sin(f), freq*np.cos(f), freq)
    scatter = smooth(-.36, .48, y) * (.18+.82*cone)
    shafts = (beams + .45) * scatter * smooth(.99, .93, sun)
    sea = mix([3, 12, 35], [7, 64, 97], smooth(-.5, .21, y))
    sea = mix(sea, [15, 157, 177], smooth(.05, .97, y))
    sea += cone[..., None] * [0, 62, 54]
    sea += shafts[..., None] * [54, 94, 83]
    sea += (surface * (ripples*.65 + crest*.52 + .06) * (.35+.65*cone))[..., None]*[72, 83, 78]
    sea += (np.exp((sun-1)*19) * (1+surface*ripples*.18))[..., None] * [98, 88, 75]
    sea = mix(sea, [252,255,246], smooth(.955, 1, sun + .012*ripples))
    bake(sea, "lightwell")


def caustics(size):
    # Refract a uniform photon grid through the slope of a multi-scale height
    # field and accumulate the resulting fold caustics on the seafloor.
    rng = np.random.default_rng(70)
    x, y = np.indices((size, size), dtype="f")
    field = np.zeros_like(x)
    for radius, weight in [(66, 64), (23, 12), (9, 1)]:
        h = gaussian_filter(rng.standard_normal(x.shape).astype("f"), radius, mode="wrap")
        field += h / h.std() * weight
    dx, dy = np.gradient(field)
    light = np.zeros_like(x)
    for factor in (21, 24, 27):
        np.add.at(light, ((x+factor*dx).astype(int) % size, (y+factor*dy).astype(int) % size), 1)
    return gaussian_filter(light, 2, mode="wrap") / 3


def floor():
    size = 1536
    y, x = (np.indices((size, size), dtype="f") + .5 - size/2) * (9.6/size)
    r, a = np.hypot(x, y), np.arctan2(x, y)
    wave = caustics(size)
    grain = noise(x*3, y*3, 75) + .6*noise(x*12, y*12, 76)
    shade = .45 + .2*np.cos(r*3) + .16*np.cos(a*8) + .08*grain
    stone = mix([8,28,50], [19,84,96], shade)
    # Irregular tesserae laid in concentric courses.
    row = np.floor(r*8)
    tiles = a * (np.maximum(1, np.floor(row*.82))*4)/(2*PI) + row*.5
    gap = np.minimum(np.abs((tiles+.5) % 1-.5), np.abs((r*8+.5) % 1-.5))
    stone *= (1 + .055*np.sin(np.floor(tiles)*71 + row*92))[..., None]
    stone *= (.72+.28*smooth(0, .06, gap))[..., None]
    bronze = mix([86,54,43], [246,193,114], .52 + .28*np.sin(a*4 + .3) + .075*grain)
    def stroke(offset, width, color=bronze):
        nonlocal stone
        stone = mix(stone, color, smooth(width+.005, width-.004, np.abs(offset)))

    # An inlaid fan of pointed leaves interleaved with two pearl necklaces.
    for radius, count, length in [(1.19, 24, .43), (2.84, 44, .31), (4.2, 52, .54)]:
        distance = r-radius
        arch = np.sqrt(np.maximum(0, 1 - np.abs(np.sin(a*count/2))))
        inside = np.abs(distance) < length * arch
        stone = mix(stone, [36, 129, 127], inside*.62)
        stroke(np.abs(distance)-length*arch, .009)
        stroke(np.hypot(distance, radius*np.sin(a*count/2)*2/count), .026, [151,229,204])
        for side in (-1,1):
            stroke(distance+side*(length+.03), .014)
            stroke(distance+side*(length+.072), .006, [137,189,157])
    for radius in [.38,.42,.58,1.83,1.86,2.36,2.39,3.31,3.37,3.93,4.78]:
        stroke(r-radius, .013 if radius > 1 else .007)
    for radius in [.46,2.25,3.57]:
        stroke(r-radius-.064*np.sin(16*a), .008)
        stroke(r-radius+.064*np.sin(16*a), .008)
    for radius in [2.02,3.78]:
        mark = np.abs(np.sin(a*80))
        length = .033 + .036*(np.cos(a*32)>.91)
        stroke(np.maximum(np.abs(r-radius)-length, mark*.045), .009)
    # Contact darkening and reflected lamplight under the pier feet.
    stone *= (.79+.25*np.exp(-((x+y*.68+1)/1.4)**2))[..., None]
    stone += (np.minimum(3.3,wave)*(.7+.32*np.sin(3*x+y)))[..., None]*[2,17,19]
    for s in (-1,1):
        dist = np.hypot(x-s*1.8, y)
        stone *= (.28+.72*smooth(.27,.74,dist))[..., None]
        stone += np.exp(-((x-s*2.24)**2/.35 + y*y/.6))[...,None]*[90,59,23]
        stone += np.exp(-((x-s*1.8)**2/.05 + y*y/1.8))[...,None]*[52,33,9]
    stone = mix(stone, [5,24,40], smooth(4.25,4.79,r))
    # A narrow diffuse shadow where each round foot meets its setting.
    foot = np.hypot(np.abs(x)-1.8, y)
    stone *= (.49+.51*smooth(.40, .59, foot))[..., None]
    bake(stone, "mosaic")
    walkway(wave)


def walkway(wave):
    # The longitudinal shell pattern echoes the platform. Maintain low
    # contrast down the middle where the step arcs and targets appear.
    y, x = np.indices((1024, 512), dtype="f")
    water = wave[:1024, ::3]
    a = np.abs(x-255.5)/256
    edge = smooth(.06, .99, a)
    path = mix([12, 53, 68], [4, 19, 37], edge)
    path += np.minimum(3,water)[...,None] * [4,15,19]
    seam = np.abs((y+16) % 64-32)
    path *= (.71 + .29*smooth(0,1.3,seam))[...,None]
    path += (.04*noise(x*.056,y*.054,48))[...,None]*path
    for i in range(3):
        distance = a - (.685+.052*i+.026*np.cos(y*PI/32 + i*PI))
        path = mix(path, [55,144,139] if i == 1 else [195,147,91],
                   smooth(.006, .001, np.abs(distance)))
    pearl = np.hypot(a-.84, (seam-16)/206)
    path = mix(path, [134,226,200], smooth(.018,.011,pearl))
    path *= (1 - .53*smooth(.71, .985, a))[...,None]
    bake(path, "causeway")


if __name__ == "__main__":
    water()
    floor()
