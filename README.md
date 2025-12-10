# Meme Generator

A modern meme generator built with React, Vite, and Material UI. Create hilarious memes by uploading images and adding customizable text overlays.

## Features

- 🖼️ **Image Upload**: Select any image as a template
- ✏️ **Text Overlay**: Add top and bottom text to your memes
- 🎨 **Customization**: 
  - Adjustable font size (20-100px)
  - Customizable text color
  - White text with thick black border (default)
- 💾 **Download**: Export your memes as high-quality PNG files
- 📱 **Responsive**: Works on desktop and mobile devices

## Getting Started

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn

### Installation

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm run dev
```

3. Open your browser and navigate to the URL shown in the terminal (usually `http://localhost:5173`)

### Build for Production

```bash
npm run build
```

The built files will be in the `dist` directory.

### Preview Production Build

```bash
npm run preview
```

## Usage

1. Click "Choose Image" to upload an image template
2. Enter your top and bottom text in the text fields
3. Adjust the font size using the slider
4. Change the text color using the color picker
5. Click "Download Meme" to save your creation

## Tech Stack

- **React 18** - UI library
- **Vite** - Build tool and dev server
- **Material UI** - Component library and styling
- **Canvas API** - Image manipulation and text rendering

## Project Structure

```
├── src/
│   ├── components/
│   │   └── MemeGenerator.jsx  # Main meme generator component
│   ├── App.jsx                 # App component with theme
│   ├── main.jsx                # Entry point
│   └── index.css               # Global styles
├── index.html                  # HTML template
├── package.json                # Dependencies
└── vite.config.js             # Vite configuration
```

## License

MIT
