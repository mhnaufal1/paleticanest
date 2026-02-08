import base64
import io
import PIL.Image

def decode_base64_image(image_data):
    if "," in image_data:
        header, encoded = image_data.split(",", 1)
    else:
        encoded = image_data

    image_bytes = base64.b64decode(encoded)
    return PIL.Image.open(io.BytesIO(image_bytes))
