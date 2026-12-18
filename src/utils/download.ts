export function downloadFile(base64: string, mime: string, filename: string) {
  const bridge = (window as any).AndroidBridge
  if (bridge && bridge.downloadBase64) {
    bridge.downloadBase64(base64, mime, filename)
    return true
  }
  // Fallback: trình duyệt
  const byteChars = atob(base64)
  const byteNums = new Array(byteChars.length)
  for (let i = 0; i < byteChars.length; i++) {
    byteNums[i] = byteChars.charCodeAt(i)
  }
  const byteArray = new Uint8Array(byteNums)
  const blob = new Blob([byteArray], { type: mime })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
  return true
}

export function downloadText(text: string, mime: string, filename: string) {
  const base64 = btoa(unescape(encodeURIComponent(text)))
  return downloadFile(base64, mime, filename)
}
