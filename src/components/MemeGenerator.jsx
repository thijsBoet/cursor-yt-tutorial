import React, { useState, useRef, useEffect } from 'react'
import {
  Container,
  Box,
  Typography,
  Button,
  Card,
  CardContent,
  TextField,
  Slider,
  Stack,
  Paper,
  Grid,
} from '@mui/material'
import {
  CloudUpload as CloudUploadIcon,
  Download as DownloadIcon,
  Image as ImageIcon,
} from '@mui/icons-material'

// Import template images
import template1 from '../assets/templates/3pdf2w.webp'
import template2 from '../assets/templates/Ancient-Aliens.jpg'
import template3 from '../assets/templates/Batman-Slapping-Robin.jpg'
import template4 from '../assets/templates/Disaster-Girl.jpg'
import template5 from '../assets/templates/Distracted-Boyfriend.jpg'
import template6 from '../assets/templates/Drake-Hotline-Bling.jpg'
import template7 from '../assets/templates/Left-Exit-12-Off-Ramp.jpg'
import template8 from '../assets/templates/Two-Buttons.jpg'

const templates = [
  { id: 1, src: template1, name: '3pdf2w' },
  { id: 2, src: template2, name: 'Ancient Aliens' },
  { id: 3, src: template3, name: 'Batman Slapping Robin' },
  { id: 4, src: template4, name: 'Disaster Girl' },
  { id: 5, src: template5, name: 'Distracted Boyfriend' },
  { id: 6, src: template6, name: 'Drake Hotline Bling' },
  { id: 7, src: template7, name: 'Left Exit 12 Off Ramp' },
  { id: 8, src: template8, name: 'Two Buttons' },
]

const MemeGenerator = () => {
  const [image, setImage] = useState(null)
  const [topText, setTopText] = useState('')
  const [bottomText, setBottomText] = useState('')
  const [fontSize, setFontSize] = useState(50)
  const [textColor, setTextColor] = useState('#ffffff')
  const [selectedTemplate, setSelectedTemplate] = useState(null)
  const canvasRef = useRef(null)

  const maxCanvasWidth = 800
  const maxCanvasHeight = 600

  // Helper function to wrap text within a maximum width
  const wrapText = (ctx, text, maxWidth, fontSize) => {
    ctx.font = `bold ${fontSize}px Impact, Arial Black, sans-serif`
    
    // Split by newlines first to preserve user's line breaks
    const paragraphs = text.split('\n')
    const lines = []
    
    paragraphs.forEach((paragraph) => {
      if (paragraph.trim() === '') {
        lines.push('')
        return
      }
      
      const words = paragraph.split(' ')
      let currentLine = words[0] || ''

      for (let i = 1; i < words.length; i++) {
        const word = words[i]
        const testLine = currentLine + ' ' + word
        const metrics = ctx.measureText(testLine)
        const testWidth = metrics.width
        
        if (testWidth > maxWidth && currentLine.length > 0) {
          lines.push(currentLine)
          currentLine = word
        } else {
          currentLine = testLine
        }
      }
      if (currentLine.length > 0) {
        lines.push(currentLine)
      }
    })
    
    return lines
  }

  // Helper function to draw wrapped text
  const drawWrappedText = (ctx, text, x, y, fontSize, color, maxWidth, imageTop, imageBottom) => {
    ctx.save()
    ctx.font = `bold ${fontSize}px Impact, Arial Black, sans-serif`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    
    const lines = wrapText(ctx, text, maxWidth, fontSize)
    const lineHeight = fontSize * 1.2
    const totalHeight = lines.length * lineHeight
    
    // Calculate start position, ensuring text stays within image bounds
    let startY
    if (y < imageTop + imageBottom / 2) {
      // Top text - start from top of image area
      startY = imageTop + fontSize / 2 + 20
    } else {
      // Bottom text - end at bottom of image area
      startY = imageBottom - totalHeight - fontSize / 2 - 20
    }
    
    // Ensure text doesn't go outside image bounds
    startY = Math.max(imageTop + fontSize / 2 + 10, Math.min(startY, imageBottom - totalHeight - fontSize / 2 - 10))

    lines.forEach((line, index) => {
      const lineY = startY + (index * lineHeight)
      
      // Skip lines that would be outside image bounds
      if (lineY < imageTop - fontSize / 2 || lineY > imageBottom + fontSize / 2) {
        return
      }
      
      // Draw black stroke (thick border)
      ctx.strokeStyle = '#000000'
      ctx.lineWidth = Math.max(4, fontSize / 10)
      ctx.lineJoin = 'round'
      ctx.miterLimit = 2
      ctx.strokeText(line, x, lineY)
      
      // Draw text fill with selected color
      ctx.fillStyle = color
      ctx.fillText(line, x, lineY)
    })
    
    ctx.restore()
  }

  // Handle template selection
  const handleTemplateSelect = (templateSrc) => {
    const img = new Image()
    img.onload = () => {
      setImage(img)
      setSelectedTemplate(templateSrc)
    }
    img.src = templateSrc
  }

  // Handle image upload
  const handleImageUpload = (event) => {
    const file = event.target.files[0]
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader()
      reader.onload = (e) => {
        const img = new Image()
        img.onload = () => {
          setImage(img)
          setSelectedTemplate(null) // Clear template selection when uploading
        }
        img.src = e.target.result
      }
      reader.readAsDataURL(file)
    }
  }

  // Download meme
  const handleDownload = () => {
    if (!image) return

    const canvas = canvasRef.current
    const tempCanvas = document.createElement('canvas')
    const tempCtx = tempCanvas.getContext('2d')

    // Use original image dimensions scaled up for better quality
    const scale = 2
    tempCanvas.width = image.width * scale
    tempCanvas.height = image.height * scale

    // Draw image at full size
    tempCtx.drawImage(image, 0, 0, tempCanvas.width, tempCanvas.height)

    // Calculate text size for temp canvas
    const tempFontSize = fontSize * scale
    
    // Calculate max width for text wrapping (80% of image width with padding)
    const maxTextWidth = tempCanvas.width * 0.8
    const imageTop = 0
    const imageBottom = tempCanvas.height

    // Draw top text with wrapping
    if (topText.trim()) {
      drawWrappedText(
        tempCtx,
        topText,
        tempCanvas.width / 2,
        tempFontSize / 2 + 20 * scale,
        tempFontSize,
        textColor,
        maxTextWidth,
        imageTop,
        imageBottom
      )
    }

    // Draw bottom text with wrapping
    if (bottomText.trim()) {
      drawWrappedText(
        tempCtx,
        bottomText,
        tempCanvas.width / 2,
        tempCanvas.height - tempFontSize / 2 - 20 * scale,
        tempFontSize,
        textColor,
        maxTextWidth,
        imageTop,
        imageBottom
      )
    }

    // Convert to image and download
    tempCanvas.toBlob((blob) => {
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = 'meme.png'
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
    }, 'image/png')
  }

  // Initialize canvas
  useEffect(() => {
    const canvas = canvasRef.current
    if (canvas) {
      canvas.width = maxCanvasWidth
      canvas.height = maxCanvasHeight
      const ctx = canvas.getContext('2d')
      ctx.fillStyle = '#ffffff'
      ctx.fillRect(0, 0, canvas.width, canvas.height)
    }
  }, [])

  // Redraw when image or text changes
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || !image) return

    const ctx = canvas.getContext('2d')
    ctx.clearRect(0, 0, canvas.width, canvas.height)

    // Calculate image dimensions to fit canvas while maintaining aspect ratio
    const imgAspect = image.width / image.height
    const canvasAspect = canvas.width / canvas.height

    let drawWidth, drawHeight, offsetX, offsetY

    if (imgAspect > canvasAspect) {
      // Image is wider than canvas
      drawWidth = canvas.width
      drawHeight = canvas.width / imgAspect
      offsetX = 0
      offsetY = (canvas.height - drawHeight) / 2
    } else {
      // Image is taller than canvas
      drawHeight = canvas.height
      drawWidth = canvas.height * imgAspect
      offsetX = (canvas.width - drawWidth) / 2
      offsetY = 0
    }

    // Draw image
    ctx.drawImage(image, offsetX, offsetY, drawWidth, drawHeight)

    // Calculate max width for text wrapping (80% of drawn image width with padding)
    const maxTextWidth = drawWidth * 0.8
    const imageTop = offsetY
    const imageBottom = offsetY + drawHeight

    // Draw top text with wrapping
    if (topText.trim()) {
      drawWrappedText(
        ctx,
        topText,
        offsetX + drawWidth / 2,
        offsetY + fontSize / 2 + 20,
        fontSize,
        textColor,
        maxTextWidth,
        imageTop,
        imageBottom
      )
    }

    // Draw bottom text with wrapping
    if (bottomText.trim()) {
      drawWrappedText(
        ctx,
        bottomText,
        offsetX + drawWidth / 2,
        offsetY + drawHeight - fontSize / 2 - 20,
        fontSize,
        textColor,
        maxTextWidth,
        imageTop,
        imageBottom
      )
    }
  }, [image, topText, bottomText, fontSize, textColor])

  return (
    <Box
      sx={{
        minHeight: '100vh',
        bgcolor: 'background.default',
        py: 4,
      }}
    >
      <Container maxWidth="xl">
        {/* Header */}
        <Box sx={{ textAlign: 'center', mb: 4 }}>
          <Typography
            variant="h1"
            component="h1"
            sx={{
              fontSize: { xs: '2rem', md: '3rem' },
              fontWeight: 800,
              mb: 1,
              color: 'primary.main',
            }}
          >
            🎭 Meme Generator
          </Typography>
          <Typography
            variant="h6"
            sx={{ color: 'text.secondary', fontWeight: 400 }}
          >
            Create hilarious memes in seconds
          </Typography>
        </Box>

        {/* Main Content */}
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', lg: '1fr 400px' },
            gap: 3,
            alignItems: 'start',
          }}
        >
          {/* Canvas Section */}
          <Card
            sx={{
              position: { lg: 'sticky' },
              top: { lg: 100 },
              p: 3,
              minHeight: { xs: 400, md: 600 },
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Box sx={{ position: 'relative', width: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
              {!image && (
                <Paper
                  sx={{
                    position: 'absolute',
                    inset: 0,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 2,
                    border: '2px dashed',
                    borderColor: 'divider',
                    bgcolor: 'background.default',
                  }}
                >
                  <ImageIcon sx={{ fontSize: 64, color: 'text.secondary' }} />
                  <Typography variant="body1" color="text.secondary">
                    Upload an image to get started
                  </Typography>
                </Paper>
              )}
              <canvas
                ref={canvasRef}
                style={{
                  maxWidth: '100%',
                  height: 'auto',
                  borderRadius: '12px',
                  display: image ? 'block' : 'none',
                  margin: '0 auto',
                }}
              />
            </Box>
          </Card>

          {/* Controls Panel */}
          <Stack spacing={2}>
            {/* Template Gallery Section */}
            <Card>
              <CardContent>
                <Stack spacing={2}>
                  <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    🖼️ Templates
                  </Typography>
                  <Grid container spacing={1}>
                    {templates.map((template) => (
                      <Grid item xs={4} key={template.id}>
                        <Paper
                          onClick={() => handleTemplateSelect(template.src)}
                          sx={{
                            position: 'relative',
                            cursor: 'pointer',
                            overflow: 'hidden',
                            borderRadius: 2,
                            border: selectedTemplate === template.src ? 3 : 1,
                            borderColor: selectedTemplate === template.src ? 'primary.main' : 'divider',
                            aspectRatio: '1 / 1',
                            '&:hover': {
                              borderColor: 'primary.main',
                              transform: 'scale(1.02)',
                              transition: 'all 0.2s',
                            },
                            transition: 'all 0.2s',
                          }}
                        >
                          <Box
                            component="img"
                            src={template.src}
                            alt={template.name}
                            sx={{
                              width: '100%',
                              height: '100%',
                              display: 'block',
                              objectFit: 'cover',
                              position: 'absolute',
                              top: 0,
                              left: 0,
                            }}
                          />
                        </Paper>
                      </Grid>
                    ))}
                  </Grid>
                </Stack>
              </CardContent>
            </Card>

            {/* Upload Section */}
            <Card>
              <CardContent>
                <Stack spacing={2}>
                  <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    📤 Upload Image
                  </Typography>
                  <Button
                    component="label"
                    variant="outlined"
                    startIcon={<CloudUploadIcon />}
                    fullWidth
                    sx={{ py: 1.5 }}
                  >
                    Choose Custom Image
                    <input
                      type="file"
                      hidden
                      accept="image/*"
                      onChange={handleImageUpload}
                    />
                  </Button>
                </Stack>
              </CardContent>
            </Card>

            {/* Text Input Section */}
            <Card>
              <CardContent>
                <Stack spacing={2}>
                  <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    ✏️ Text Content
                  </Typography>
                  <TextField
                    label="Top Text"
                    variant="outlined"
                    fullWidth
                    multiline
                    rows={3}
                    value={topText}
                    onChange={(e) => setTopText(e.target.value)}
                    placeholder="Enter top text..."
                  />
                  <TextField
                    label="Bottom Text"
                    variant="outlined"
                    fullWidth
                    multiline
                    rows={3}
                    value={bottomText}
                    onChange={(e) => setBottomText(e.target.value)}
                    placeholder="Enter bottom text..."
                  />
                </Stack>
              </CardContent>
            </Card>

            {/* Customize Section */}
            <Card>
              <CardContent>
                <Stack spacing={3}>
                  <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    🎨 Customize
                  </Typography>

                  {/* Font Size Slider */}
                  <Box>
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                      Font Size: {fontSize}px
                    </Typography>
                    <Slider
                      value={fontSize}
                      onChange={(e, newValue) => setFontSize(newValue)}
                      min={20}
                      max={100}
                      valueLabelDisplay="auto"
                      sx={{ mt: 1 }}
                    />
                  </Box>

                  {/* Color Picker */}
                  <Box>
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                      Text Color
                    </Typography>
                    <Stack direction="row" spacing={2} alignItems="center" sx={{ mt: 1 }}>
                      <input
                        type="color"
                        value={textColor}
                        onChange={(e) => setTextColor(e.target.value)}
                        style={{
                          width: 70,
                          height: 50,
                          border: '2px solid',
                          borderColor: '#ff9800',
                          borderRadius: '8px',
                          cursor: 'pointer',
                        }}
                      />
                      <Typography variant="body2" sx={{ fontFamily: 'monospace' }}>
                        {textColor.toUpperCase()}
                      </Typography>
                    </Stack>
                  </Box>
                </Stack>
              </CardContent>
            </Card>

            {/* Download Button */}
            <Button
              variant="contained"
              size="large"
              startIcon={<DownloadIcon />}
              fullWidth
              onClick={handleDownload}
              disabled={!image}
              sx={{ py: 1.5, fontSize: '1rem' }}
            >
              Download Meme
            </Button>
          </Stack>
        </Box>
      </Container>
    </Box>
  )
}

export default MemeGenerator
