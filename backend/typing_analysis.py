"""Typing behaviour calculator: WPM and average keystroke delay."""


def calculate_typing_behavior(typed_text: str, start_time: float, end_time: float):
    total_chars = len(typed_text or "")
    elapsed_seconds = max(float(end_time) - float(start_time), 1.0)
    elapsed_minutes = elapsed_seconds / 60.0
    words = total_chars / 5.0
    wpm = words / elapsed_minutes if elapsed_minutes > 0 else 0.0
    avg_delay = elapsed_seconds / total_chars if total_chars > 0 else 0.0
    return round(wpm, 2), round(avg_delay, 4)
