# PaddleOCR Text Extraction Web Application

## Project Overview

This project is a web-based Optical Character Recognition (OCR) application developed using Python, PaddleOCR, and Flask. It provides a simple web interface that allows users to upload images and extract text from them automatically using PaddleOCR.

The main objective of this project is to simplify text extraction from images by integrating PaddleOCR into a Flask-based web application.

## Features

- **Image Upload:** Users can upload images containing text through the web interface.
- **Text Detection:** PaddleOCR detects text regions within uploaded images.
- **Text Recognition:** Recognizes and extracts text from detected regions.
- **Web Interface:** Flask provides a user-friendly interface for interacting with the OCR system.
- **Result Display:** Extracted text is displayed directly on the web page.

## Technologies Used

- **Python** – Main programming language.
- **PaddleOCR** – OCR engine used for text detection and recognition.
- **Flask** – Backend web framework.
- **HTML** – Structure of the web interface.
- **CSS** – Styling and layout of the application.
- **OpenCV** – Image processing and handling.

## How It Works

1. Users open the web application through their browser.
2. An image containing text is uploaded through the interface.
3. The Flask backend receives the uploaded image.
4. PaddleOCR processes the image and performs text detection and recognition.
5. The extracted text is returned by the OCR engine.
6. The recognized text is displayed on the web interface.

