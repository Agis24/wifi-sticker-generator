import React, { useMemo, useRef, useState } from 'react'
import QRCode from 'react-qr-code'
import { toPng } from 'html-to-image'
import './App.css'

type SecurityOption = 'WPA' | 'WEP' | 'nopass'

const SECURITY_CHOICES: Array<{ value: SecurityOption; label: string }> = [
  { value: 'WPA', label: 'WPA/WPA2/WPA3' },
  { value: 'WEP', label: 'WEP' },
  { value: 'nopass', label: 'Open network' },
]

const escapeField = (value: string) => value.replace(/([\\;,:"])/g, '\\$1')

const buildWifiString = ({
  ssid,
  password,
  security,
}: {
  ssid: string
  password: string
  security: SecurityOption
}) => {
  const safeSsid = escapeField(ssid.trim())
  const safePassword = escapeField(password)

  if (!safeSsid) return ''
  if (security === 'nopass') {
    return `WIFI:T:nopass;S:${safeSsid};;`
  }
  return `WIFI:T:${security};S:${safeSsid};P:${safePassword};;`
}

const downloadAsPng = async (
  node: HTMLElement | null,
  fileName: string,
  pixelRatio = 3,
) => {
  if (!node) return
  try {
    const dataUrl = await toPng(node, { cacheBust: true, pixelRatio })
    const link = document.createElement('a')
    link.download = fileName
    link.href = dataUrl
    link.click()
  } catch (error) {
    console.error('Unable to export image', error)
  }
}

function App() {
  const [ssid, setSsid] = useState('NeonNet')
  const [password, setPassword] = useState('Galactic2025!')
  const [security, setSecurity] = useState<SecurityOption>('WPA')

  const qrRef = useRef<HTMLDivElement>(null)
  const stickerRef = useRef<HTMLDivElement>(null)

  const wifiPayload = useMemo(
    () => buildWifiString({ ssid, password, security }),
    [ssid, password, security],
  )

  const readyForExport =
    ssid.trim().length > 0 && (security === 'nopass' || password.trim().length)

  const handleDownloadQr = () =>
    downloadAsPng(
      qrRef.current,
      `${ssid.trim() || 'wifi'}-qr.png`.replace(/\s+/g, '-').toLowerCase(),
    )

  const handleDownloadSticker = () =>
    downloadAsPng(
      stickerRef.current,
      `${ssid.trim() || 'wifi'}-sticker.png`
        .replace(/\s+/g, '-')
        .toLowerCase(),
      3.5,
    )

  const handlePrintSticker = async () => {
    if (!stickerRef.current) return
    try {
      const dataUrl = await toPng(stickerRef.current, {
        cacheBust: true,
        pixelRatio: 3,
      })
      const printWindow = window.open('', '_blank', 'height=720,width=540')
      if (!printWindow) return

      printWindow.document.write(`
        <!doctype html>
        <html>
          <head>
            <title>Wi‑Fi Sticker</title>
            <style>
              body { margin: 0; display: flex; justify-content: center; align-items: center; background: #0b1020; height: 100vh; }
              img { max-width: 100%; height: auto; }
            </style>
          </head>
          <body>
            <img id="sticker-img" src="${dataUrl}" />
          </body>
        </html>
      `)
      printWindow.document.close()

      const img = printWindow.document.getElementById('sticker-img') as HTMLImageElement | null

      const triggerPrint = () => {
        printWindow.focus()
        printWindow.print()
        printWindow.onafterprint = () => printWindow.close()
      }

      if (!img) {
        triggerPrint()
        return
      }

      if (img.complete) {
        setTimeout(triggerPrint, 50)
      } else {
        img.onload = triggerPrint
        img.onerror = triggerPrint
      }
    } catch (error) {
      console.error('Unable to print sticker', error)
    }
  }

  return (
    <div className="app-shell">
      <div className="grid-glow grid-glow--one" />
      <div className="grid-glow grid-glow--two" />
      <div className="grid-glow grid-glow--three" />

      <header className="hero">
        <div>
          <p className="pill">Neon Lab · Wi‑Fi sticker forge</p>
          <h1>
            Craft futuristic Wi‑Fi stickers
            <span className="accent"> in seconds</span>
          </h1>
          <p className="lede">
            Generate a scannable QR code and a print‑ready sticker with your
            Wi‑Fi name and password. Download as PNG or print directly.
          </p>
          <div className="hero-actions">
            <span className="stat">
              <span className="stat-number">2</span>
              export modes
            </span>
            <span className="stat">
              <span className="stat-number">∞</span>
              sticker runs
            </span>
            <span className="stat">
              <span className="stat-number">QR</span>
              ready to scan
            </span>
          </div>
        </div>
        <div className="hero-badge">
          <div className="badge-core">
            <span className="dot" />
            <div>
              <p className="badge-label">Instant QR</p>
              <p className="badge-value">99.9% readability</p>
            </div>
          </div>
          <div className="badge-core">
            <span className="dot dot--green" />
            <div>
              <p className="badge-label">Sticker ready</p>
              <p className="badge-value">High‑res PNG export</p>
            </div>
          </div>
        </div>
      </header>

      <main className="content-grid">
        <section className="panel form-panel">
          <div className="panel-header">
            <div>
              <p className="eyebrow">Network</p>
              <h2>Enter Wi‑Fi details</h2>
              <p className="muted">
                Your data stays local. Update the fields and the QR updates
                live.
              </p>
            </div>
            <span className="chip chip--pulse">Live preview</span>
          </div>

          <div className="form-grid">
            <label className="field">
              <span className="label">Network name (SSID)</span>
              <input
                value={ssid}
                onChange={(event) => setSsid(event.target.value)}
                placeholder="e.g. Orbital Hub"
                autoComplete="off"
              />
            </label>
            <label className="field">
              <span className="label">Password</span>
              <input
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Keep it secret, keep it safe"
                autoComplete="off"
                type="text"
                disabled={security === 'nopass'}
              />
            </label>
            <div className="field">
              <span className="label">Security</span>
              <div className="segmented">
                {SECURITY_CHOICES.map((choice) => (
                  <button
                    key={choice.value}
                    type="button"
                    className={`segmented-button ${
                      security === choice.value ? 'is-active' : ''
                    }`}
                    onClick={() => setSecurity(choice.value)}
                  >
                    {choice.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="export-actions">
            <div className="inline-text">
              <span className="chip chip--ghost">PNG ready</span>
              <p className="muted">
                Download just the QR or the full sticker with details.
              </p>
            </div>
            <div className="button-row">
              <button
                className="btn primary"
                onClick={handleDownloadSticker}
                disabled={!readyForExport}
              >
                Download sticker (PNG)
              </button>
              <button
                className="btn ghost"
                onClick={handleDownloadQr}
                disabled={!readyForExport}
              >
                Download QR (PNG)
              </button>
              <button
                className="btn outline"
                onClick={handlePrintSticker}
                disabled={!readyForExport}
              >
                Print sticker
              </button>
            </div>
          </div>
        </section>

        <section className="panel preview-panel">
          <div className="panel-header">
            <div>
              <p className="eyebrow">Preview</p>
              <h2>Sticker & QR</h2>
            </div>
            <span className="chip chip--glow">
              {readyForExport ? 'Ready to export' : 'Add Wi‑Fi details'}
            </span>
          </div>

          <div className="preview-grid">
            <div className="qr-card" ref={qrRef}>
              <div className="qr-card__header">
                <p className="muted">QR only</p>
              </div>
              <div className="qr-wrapper">
                <QRCode
                  value={readyForExport ? wifiPayload : 'WIFI:S:preview;;'}
                  size={220}
                  fgColor="#EAF2FF"
                  bgColor="transparent"
                />
              </div>
              <p className="qr-caption">
                Point your camera to join <span>{ssid || 'your network'}</span>
              </p>
            </div>

            <div className="sticker-card" ref={stickerRef}>
              <div className="sticker-grid">
                <div>
                  <p className="eyebrow">Wi‑Fi sticker</p>
                  <h3>{ssid || 'Your network'}</h3>
                  <div className="meta">
                    <span className="meta-label">Password</span>
                    <span className="meta-value">
                      {security === 'nopass' ? 'Open network' : password || '••••••••'}
                    </span>
                  </div>
                  <div className="meta">
                    <span className="meta-label">Security</span>
                    <span className="meta-value">
                      {SECURITY_CHOICES.find((choice) => choice.value === security)
                        ?.label || security}
                    </span>
                  </div>
                  <div className="status">
                    <span className="status-dot" />
                    <p>Scan to connect instantly</p>
                  </div>
                </div>
                <div className="sticker-qr">
                  <div className="sticker-qr__inner">
                    <QRCode
                      value={readyForExport ? wifiPayload : 'WIFI:S:preview;;'}
                      size={180}
                      fgColor="#0B1020"
                      bgColor="#EAF2FF"
                      style={{ height: 'auto', width: '100%' }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  )
}

export default App
