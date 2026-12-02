import { PDFParse } from 'pdf-parse'
import multer from 'multer'
export const pdfUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 8 * 1024 * 1024, files: 4 }
})
export async function readPDF(buffer, options = {}) {
  if (!buffer?.subarray(0, 1024).includes('%PDF-'))
    throw Error('Файл не является PDF.')
  const parser = new PDFParse({ data: new Uint8Array(buffer) })
  let worker
  try {
    const result = await parser.getText({ ...options, pageJoiner: '' })
    const pages = []
    for (const page of result.pages) {
      let text = page.text.trim()
      if (!text || /^\d{1,4}$/u.test(text)) {
        if (!worker) {
          const { createWorker } = await import('tesseract.js')
          const { default: russian } = await import('@tesseract.js-data/rus')
          worker = await createWorker('rus', 1, { langPath: russian.langPath, cacheMethod: 'none' })
        }
        const image = await parser.getScreenshot({
          partial: [page.num], desiredWidth: 1600, imageBuffer: true, imageDataUrl: false
        })
        const recognized = await worker.recognize(Buffer.from(image.pages[0].data))
        text = recognized.data.text.trim() || text
      }
      if (text) pages.push(text)
    }
    if (!pages.length) throw Error('Не удалось распознать текст PDF.')
    return pages.join('\n')
  } finally {
    await worker?.terminate()
    await parser.destroy()
  }
}
