def build_palette_prompt(user_theme: str, mode: str) -> str:
    return f"""
    Bertindaklah sebagai Senior Brand Designer.
    Buatkan palet warna UI/UX modern (5 warna) untuk tema: "{user_theme}".

    CONSTRAINT:
    1. Harmoni: {mode}
    2. Format HEX
    3. Output hanya JSON valid.

    {{
        "meta": {{"theme": "{user_theme}", "mode": "{mode}"}},
        "palette": {{
            "colors": ["#hex1", "#hex2", "#hex3", "#hex4", "#hex5"]
        }},
        "info": {{
            "title": "Nama Palet",
            "philosophy": "Penjelasan singkat dalam Bahasa Indonesia."
        }}
    }}
    """

def build_vision_prompt() -> str:
    return """
    Bertindak sebagai Senior Art Director.
    Analisis desain berikut.

    Output JSON:
    {
        "score": 85,
        "critique": "Kritik singkat.",
        "suggestions": ["Saran 1", "Saran 2"],
        "colors": [
            {"hex": "#HEX", "meaning": "Makna warna"}
        ]
    }
    """
