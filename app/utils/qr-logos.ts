// Preset logos offered in the QR code dialog. Files live in public/qr-logos/
// and are served from the same origin, so the PNG download never taints the
// canvas. Names are brand names and are intentionally not translated.
export interface QRLogoPreset {
  id: string
  name: string
  src: string
}

export const QR_LOGO_PRESETS: QRLogoPreset[] = [
  { id: 'pupifer-pup', name: 'Pupifer pup', src: '/qr-logos/pupifer-pup.png' },
  { id: 'pupifer-p', name: 'Pupifer P', src: '/qr-logos/pupifer-p.png' },
  { id: 'pupifer-favicon', name: 'Halo icon', src: '/qr-logos/pupifer-favicon.png' },
  { id: 'kink-wonderland', name: 'Kink Wonderland', src: '/qr-logos/kink-wonderland.png' },
  { id: 'kink-wonderland-crown', name: 'Kink Wonderland crown', src: '/qr-logos/kink-wonderland-crown.png' },
]

// Share of the QR code's width the centre logo may take. Kept small so the
// code stays easy to scan; error correction is raised to H whenever a logo
// is shown.
export const QR_LOGO_SIZE = 0.25
