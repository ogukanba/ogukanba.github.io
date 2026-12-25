"""Generate original, license-free ambient sketches for the website template."""

from pathlib import Path
import wave

import numpy as np

SAMPLE_RATE = 22_050
OUTPUT = Path(__file__).resolve().parents[1] / "public" / "audio"


def soft_noise(rng: np.random.Generator, length: int, window: int) -> np.ndarray:
    noise = rng.normal(0, 1, length + window)
    return np.convolve(noise, np.ones(window) / window, mode="valid")[:length]


def finish(signal: np.ndarray, seconds: int) -> np.ndarray:
    t = np.linspace(0, seconds, len(signal), endpoint=False)
    fade = np.minimum(t / 2.5, 1) * np.minimum((seconds - t) / 3.5, 1)
    signal = signal * np.clip(fade, 0, 1)
    signal = np.tanh(signal)
    signal *= 0.78 / max(np.max(np.abs(signal)), 0.001)
    return signal


def underwater(seconds: int = 28) -> np.ndarray:
    rng = np.random.default_rng(17)
    t = np.linspace(0, seconds, SAMPLE_RATE * seconds, endpoint=False)
    signal = np.zeros_like(t)
    for frequency, gain, drift in [(55, 0.26, 0.16), (82.5, 0.12, 0.11), (110.2, 0.07, 0.08)]:
        phase = 2 * np.pi * frequency * t + drift * np.sin(2 * np.pi * 0.07 * t)
        signal += gain * np.sin(phase)
    signal += 1.8 * soft_noise(rng, len(t), 420)
    for start, frequency in [(3.5, 659), (8.2, 523), (13.8, 784), (19.5, 587), (23.2, 880)]:
        local = t - start
        mask = local >= 0
        bell = np.sin(2 * np.pi * frequency * local) * np.exp(-np.maximum(local, 0) * 1.6)
        bell += 0.25 * np.sin(2 * np.pi * frequency * 2.01 * local) * np.exp(-np.maximum(local, 0) * 2.8)
        signal += 0.12 * bell * mask
    return finish(signal, seconds)


def after_rain(seconds: int = 24) -> np.ndarray:
    rng = np.random.default_rng(29)
    t = np.linspace(0, seconds, SAMPLE_RATE * seconds, endpoint=False)
    rain = soft_noise(rng, len(t), 5) * 0.07 + soft_noise(rng, len(t), 85) * 0.45
    rain *= 0.65 + 0.35 * np.sin(2 * np.pi * 0.045 * t + 0.8)
    signal = rain
    signal += 0.12 * np.sin(2 * np.pi * 73.4 * t + 0.25 * np.sin(t * 0.3))
    signal += 0.06 * np.sin(2 * np.pi * 146.8 * t)
    for start in np.arange(1.2, seconds - 2, 2.7):
        local = t - start
        mask = local >= 0
        frequency = float(rng.choice([392, 440, 523, 659]))
        tone = np.sin(2 * np.pi * frequency * local) * np.exp(-np.maximum(local, 0) * 4.2)
        signal += 0.08 * tone * mask
    return finish(signal, seconds)


def neon(seconds: int = 30) -> np.ndarray:
    rng = np.random.default_rng(43)
    t = np.linspace(0, seconds, SAMPLE_RATE * seconds, endpoint=False)
    signal = 0.07 * np.sin(2 * np.pi * 48 * t)
    signal += 1.1 * soft_noise(rng, len(t), 700)
    for start in np.arange(0.8, seconds - 1, 1.5):
        local = t - start
        mask = local >= 0
        envelope = np.exp(-np.maximum(local, 0) * 7)
        pulse = np.sin(2 * np.pi * (96 * local + 7 * (1 - np.exp(-np.maximum(local, 0) * 4))))
        signal += 0.25 * pulse * envelope * mask
        shimmer = soft_noise(rng, len(t), 14) * np.exp(-np.maximum(local, 0) * 12) * mask
        signal += 0.13 * shimmer
    return finish(signal, seconds)


def save(name: str, signal: np.ndarray) -> None:
    OUTPUT.mkdir(parents=True, exist_ok=True)
    pcm = (np.clip(signal, -1, 1) * 32767).astype("<i2")
    with wave.open(str(OUTPUT / name), "wb") as audio:
        audio.setnchannels(1)
        audio.setsampwidth(2)
        audio.setframerate(SAMPLE_RATE)
        audio.writeframes(pcm.tobytes())
    print(f"Created {name}: {len(signal) / SAMPLE_RATE:.0f}s")


if __name__ == "__main__":
    save("underwater.wav", underwater())
    save("after-rain.wav", after_rain())
    save("neon.wav", neon())
