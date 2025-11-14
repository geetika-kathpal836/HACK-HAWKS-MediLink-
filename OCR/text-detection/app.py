import os
from flask import Flask, request, jsonify
from PIL import Image
import pytesseract

# This line is only needed for some Windows installs.
# If you're on Mac/Linux, you can probably delete it.
# If on Windows, change this to where you installed Tesseract, e.g.:
# pytesseract.pytesseract.tesseract_cmd = r'C:\Program Files\Tesseract-OCR\tesseract.exe'

# Create the Flask app
app = Flask(__name__)

@app.route('/api/read-text', methods=['POST'])
def read_text_from_image():
    """
    This is the main endpoint. It expects an image file
    in a form field named 'image'.
    """
    # Check if an image was sent
    if 'image' not in request.files:
        return jsonify({"error": "No image file provided"}), 400

    image_file = request.files['image']

    # Check if the file is empty
    if image_file.filename == '':
        return jsonify({"error": "No image file selected"}), 400

    try:
        # Open the image using the Pillow (PIL) library
        image = Image.open(image_file.stream)

        # Use pytesseract to "read" the text from the image
        extracted_text = pytesseract.image_to_string(image)

        # Send the extracted text back as a JSON response
        return jsonify({
            "success": True,
            "text": extracted_text.strip()
        })

    except Exception as e:
        # Handle any errors
        return jsonify({"error": f"Could not process image: {str(e)}"}), 500

# This line starts your server
if __name__ == '__main__':
    # 'host="0.0.0.0"' makes it accessible to your teammates on the same network
    app.run(debug=True, host='0.0.0.0', port=5000)