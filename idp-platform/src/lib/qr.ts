import QRCode from 'qrcode'

export async function generateQRCode(applicationId: string): Promise<Buffer> {
  const url = `${process.env.NEXT_PUBLIC_APP_URL}/verify/${applicationId}`
  const dataUrl = await QRCode.toDataURL(url, {
    width: 200,
    margin: 1,
    color: { dark: '#000000', light: '#ffffff' }
  })
  const base64 = dataUrl.replace('data:image/png;base64,', '')
  return Buffer.from(base64, 'base64')
}

