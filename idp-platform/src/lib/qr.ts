import QRCode from 'qrcode';

export async function generateQRCode(applicationId: string): Promise<string> {
  const url = `${process.env.NEXT_PUBLIC_APP_URL}/verify/${applicationId}`;
  return QRCode.toDataURL(url, {
    errorCorrectionLevel: 'H',
    margin: 2,
    width: 256,
    color: { dark: '#001A66', light: '#FFFFFF' },
  });
}
