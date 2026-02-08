import re

def clean_json_string(text: str) -> str:
    cleaned = re.sub(r"```(json)?", "", text)
    return cleaned.strip()
