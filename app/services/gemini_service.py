import google.generativeai as genai

model = genai.GenerativeModel("gemini-flash-latest")

def generate_text(prompt: str) -> str:
    response = model.generate_content(prompt)
    return response.text

def generate_multimodal(prompt: str, image):
    response = model.generate_content([prompt, image])
    return response.text
