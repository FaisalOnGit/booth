# PRD — BRUTAL BOOTH

**Product:** BRUTAL BOOTH  
**Type:** Mobile-friendly Web Photobooth  
**Tech Stack:** React + Vite + Bun + TypeScript  
**Design Style:** Playful Neo-Brutalism  
**Status:** MVP

---

## 1. Product Overview

**BRUTAL BOOTH** adalah web app photobooth yang memungkinkan user mengambil beberapa foto menggunakan kamera perangkat, memilih frame, menggabungkan foto menjadi photo strip, lalu menyimpan atau membagikan hasilnya.

Konsep visual menggunakan **playful neo-brutalism**:

- Cream/off-white background
- Bold typography
- Thick dark borders
- Hard shadows
- Pink, yellow, teal, purple, blue accents
- Sticker/doodle decoration
- Retro digital camera aesthetic
- Mobile-first interface

### Core Principle

> **No login. No account. Just photos.**

User dapat langsung menggunakan photobooth tanpa registrasi.

---

## 2. Goals

### Primary Goals

1. User dapat membuka photobooth dari smartphone.
2. User dapat mengakses kamera device.
3. User dapat memilih frame sebelum mengambil foto.
4. User dapat mengambil beberapa foto dengan countdown.
5. Foto otomatis dimasukkan ke frame.
6. User dapat melihat hasil akhir.
7. User dapat download hasil dalam bentuk image.
8. User dapat melakukan photobooth kembali.

### Secondary Goals

- Share hasil melalui Web Share API.
- Support desktop/tablet.
- Menyediakan beberapa kategori frame.
- Menyediakan beberapa style/vibe.

---

## 3. Non-Goals MVP

Untuk versi pertama **tidak perlu**:

- Login/register
- User account
- Database
- Cloud storage
- Payment
- Social feed
- Follow/follower
- AI face filter
- Backend API
- Admin dashboard

Semua proses foto dapat dilakukan **client-side**.

---

## 4. User Flow

```text
Landing Page
      │
      ▼
Choose Frame
      │
      ▼
Camera Permission
      │
      ▼
Take Photo
      │
      ├── Countdown
      ├── Capture
      └── Repeat
             │
             ▼
        Photo Preview
             │
             ▼
        Generate Result
             │
             ▼
       Result / Photo Strip
          │      │
          │      ├── Download
          │      ├── Share
          │      └── Take Another
          │
          ▼
        Landing
```

---

## 5. Pages

MVP memiliki **4 halaman utama**.

```text
/
├── Home
│
├── /frame
│   └── Choose Frame
│
├── /camera
│   └── Take Photos
│
└── /result
    └── Result
```

---

## 6. Page 1 — Home

### Tujuan

Memperkenalkan BRUTAL BOOTH dan mengarahkan user ke photobooth.

### Content

Header:

```text
📷 BRUTAL BOOTH
```

Hero:

```text
TAKE YOUR
PHOTO.

MAKE IT
SPECIAL.
```

CTA:

```text
START BOOTH →
```

Vibe selector:

```text
CLASSIC
Y2K
FILM
CUTE
PARTY
MINIMAL
```

Footer/microcopy:

```text
NO LOGIN.
NO ACCOUNT.
JUST PHOTOS.
```

### Interaction

Klik `START BOOTH`:

```text
→ /frame
```

---

## 7. Page 2 — Choose Frame

### Tujuan

User memilih template/frame sebelum mengambil foto.

### Header

```text
BRUTAL BOOTH
STEP 2 / 4
CHOOSE FRAME
```

### Category

```text
ALL
CLASSIC
Y2K
FILM
CUTE
```

### Frame Grid

MVP minimal memiliki 6 frame:

```text
Classic
Polaroid
Film Strip
Windows 98
Colorful Organic
Y2K
```

Setiap frame berupa preview card.

### Selected State

Frame yang dipilih memiliki:

- Pink border
- Check icon
- Slightly elevated
- Hard shadow

### Navigation

```text
← BACK                NEXT →
```

`NEXT` disabled jika belum memilih frame.

---

## 8. Page 3 — Camera

Ini adalah core feature.

### Camera UI

```text
REC

                    ⚡  ↻


       CAMERA PREVIEW


              3


        GALLERY

             ●

                       FLIP
```

### Features

#### Camera

Menggunakan:

```js
navigator.mediaDevices.getUserMedia()
```

Default:

```text
Front Camera
```

User dapat switch:

```text
Front ↔ Back
```

### Countdown

Sebelum capture:

```text
3
2
1
```

Setiap angka tampil besar di tengah kamera.

Duration:

```text
1 second
```

### Capture

Ketika countdown selesai:

```text
FLASH
```

Kemudian foto diambil menggunakan Canvas.

### Photo Count

Contoh frame membutuhkan 4 foto:

```text
PHOTO 1 / 4
```

Setelah foto pertama:

```text
PHOTO 2 / 4
```

dan seterusnya.

### Retake

Setelah capture:

```text
PHOTO TAKEN

[ RETAKE ]

[ USE PHOTO ]
```

Jika `RETAKE`:

```text
Foto sebelumnya dibuang.
```

Jika `USE PHOTO`:

```text
Lanjut ke foto berikutnya.
```

---

## 9. Camera Technical Flow

```text
getUserMedia()
      │
      ▼
<video>
      │
      ▼
Countdown
      │
      ▼
Canvas
      │
      ▼
Canvas.toBlob()
      │
      ▼
Photo Blob
      │
      ▼
Photo State
```

---

## 10. Photo State

```ts
interface CapturedPhoto {
  id: string
  blob: Blob
  url: string
}
```

Session:

```ts
interface BoothSession {
  frameId: string
  photos: CapturedPhoto[]
}
```

Contoh:

```text
BoothSession
├── frameId: "classic-01"
├── photos
│   ├── photo-01
│   ├── photo-02
│   ├── photo-03
│   └── photo-04
└── result
```

---

## 11. Page 4 — Result

Setelah seluruh foto selesai:

```text
GENERATING PHOTO...
```

Kemudian:

```text
YOUR PHOTO
IS READY!
```

Preview hasil:

```text
┌─────────────────┐
│                 │
│     PHOTO 1     │
│                 │
├─────────────────┤
│     PHOTO 2     │
│                 │
├─────────────────┤
│     PHOTO 3     │
│                 │
├─────────────────┤
│     PHOTO 4     │
│                 │
│  BRUTAL BOOTH   │
│  01.12.2026     │
└─────────────────┘
```

---

## 12. Result Actions

### Download

```text
↓ DOWNLOAD
```

Output:

```text
PNG
```

High-resolution image.

### Share

Gunakan:

```js
navigator.share()
```

Jika browser tidak mendukung:

```text
fallback → Download
```

### Take Another

```text
↻ TAKE ANOTHER
```

Kembali ke:

```text
/frame
```

---

## 13. Frame System

Frame sebaiknya dibuat **data-driven**, bukan hardcode satu-satu.

```ts
interface FrameTemplate {
  id: string
  name: string
  category: FrameCategory
  photoCount: number
  aspectRatio: number
  background: string
  accent: string
}
```

Contoh:

```ts
const frames = [
  {
    id: "classic",
    name: "Classic",
    category: "classic",
    photoCount: 4,
  },
  {
    id: "film",
    name: "Film Strip",
    category: "film",
    photoCount: 3,
  },
  {
    id: "y2k",
    name: "Y2K",
    category: "y2k",
    photoCount: 4,
  },
]
```

Dengan pendekatan ini, menambah frame baru tidak membutuhkan perubahan flow.

---

## 14. Image Composition

Final image dibuat menggunakan:

```text
Canvas API
```

Pipeline:

```text
Captured Photos
      │
      ▼
Resize / Crop
      │
      ▼
Frame Template
      │
      ▼
Decoration
      │
      ▼
Date / Branding
      │
      ▼
Canvas
      │
      ▼
PNG Blob
      │
      ▼
Download / Share
```

---

## 15. Design System

### Color Palette

| Token | Color | Hex |
|---|---|---|
| Base | Cream | `#F7F0E8` |
| Text | Dark Navy | `#252936` |
| Pink | Pink | `#F05A9D` |
| Yellow | Yellow | `#F8C94A` |
| Teal | Teal | `#35B7A5` |
| Purple | Purple | `#9B5DE5` |
| Blue | Blue | `#6EA8FF` |

### Neo-Brutalist Rules

Border:

```css
border: 2px solid #252936;
```

Shadow:

```css
box-shadow: 6px 6px 0 #252936;
```

**Tidak menggunakan soft shadow.**

### Button

Ketika hover:

```text
translate: 3px 3px
```

Shadow berkurang.

Ketika active:

```text
translate: 6px 6px
```

---

## 16. Typography

### Heading

Gunakan font bold seperti:

- Archivo Black
- Space Grotesk

### Monospace

Untuk metadata:

- IBM Plex Mono

Contoh:

```text
STEP 3 / 4
CAM 01
01.12.2026
PHOTO 003
```

---

## 17. Responsive Design

Target utama:

### Mobile

```text
320px+
```

Prioritas:

```text
375 × 812
390 × 844
```

### Tablet

```text
768px+
```

### Desktop

```text
1024px+
```

Desktop tidak perlu dibuat seperti dashboard. Photobooth tetap berada di tengah.

---

## 18. Mobile Camera

Gunakan:

```css
min-height: 100dvh;
```

Camera preview:

```css
object-fit: cover;
```

`100dvh` digunakan agar layout mobile tidak bermasalah ketika browser address bar muncul/hilang.

---

## 19. Tech Stack

### Runtime

**Bun**

```bash
bun install
bun run dev
```

### Frontend

- React
- Vite
- TypeScript

### Styling

- Tailwind CSS
- Custom CSS untuk neo-brutalist effects, stickers, rotations, decorative shapes, dan camera effects.

### Routing

- React Router

Routes:

```text
/
/frame
/camera
/result
```

### State Management

**Zustand**

State utama:

```text
selectedFrame
photos[]
currentPhoto
cameraFacingMode
sessionStatus
resultImage
```

---

## 20. Suggested Folder Structure

```text
src/
├── assets/
│   ├── frames/
│   ├── stickers/
│   └── icons/
│
├── components/
│   ├── ui/
│   │   ├── BrutalButton.tsx
│   │   ├── BrutalCard.tsx
│   │   └── Sticker.tsx
│   │
│   └── booth/
│       ├── CameraPreview.tsx
│       ├── Countdown.tsx
│       ├── CaptureButton.tsx
│       ├── FramePreview.tsx
│       └── PhotoStrip.tsx
│
├── data/
│   ├── frames.ts
│   └── stickers.ts
│
├── hooks/
│   ├── useCamera.ts
│   ├── useCountdown.ts
│   └── useBooth.ts
│
├── pages/
│   ├── Home.tsx
│   ├── Frame.tsx
│   ├── Camera.tsx
│   └── Result.tsx
│
├── store/
│   └── boothStore.ts
│
├── types/
│   └── booth.ts
│
├── utils/
│   ├── camera.ts
│   ├── canvas.ts
│   └── download.ts
│
├── App.tsx
└── main.tsx
```

---

## 21. Browser APIs

### Camera

```js
navigator.mediaDevices.getUserMedia()
```

### Download

```js
URL.createObjectURL(blob)
```

### Share

```js
navigator.share()
```

### Canvas

```js
HTMLCanvasElement
```

Tidak diperlukan library image-processing berat untuk MVP.

---

## 22. Privacy

Foto diproses client-side:

```text
Camera
   ↓
Browser
   ↓
Canvas
   ↓
Final Image
```

Tidak ada upload otomatis ke server.

User secara eksplisit memilih:

```text
Download
```

atau:

```text
Share
```

Selling point:

> **YOUR PHOTOS STAY ON YOUR DEVICE.**

---

## 23. Error States

### Camera Permission Denied

```text
WE NEED YOUR CAMERA.

Please allow camera access
to use BRUTAL BOOTH.

[ TRY AGAIN ]
```

### Camera Unavailable

```text
CAMERA NOT FOUND.

Try another device.
```

### Unsupported Browser

```text
YOUR BROWSER IS TOO OLD.

Try Chrome, Safari, or Edge.
```

### Share Unsupported

Fallback:

```text
DOWNLOAD PHOTO
```

---

## 24. MVP Acceptance Criteria

### Home

- [ ] Landing page responsive
- [ ] CTA dapat menuju frame
- [ ] Neo-brutalist design diterapkan

### Frame

- [ ] Frame dapat dipilih
- [ ] Selected state terlihat
- [ ] Category filter bekerja
- [ ] Next button bekerja

### Camera

- [ ] Camera permission dapat diminta
- [ ] Front camera dapat digunakan
- [ ] Camera flip bekerja
- [ ] Countdown bekerja
- [ ] Capture bekerja
- [ ] Retake bekerja
- [ ] Multiple photos dapat diambil

### Result

- [ ] Semua foto masuk ke template
- [ ] Canvas menghasilkan final image
- [ ] Preview hasil tampil
- [ ] Download PNG bekerja
- [ ] Share bekerja jika browser mendukung
- [ ] Take Another mengulang session

---

## 25. MVP Development Priority

### Phase 1 — Foundation

```text
Bun
React
Vite
TypeScript
Tailwind
React Router
Zustand
```

### Phase 2 — UI

```text
Home
Frame Selection
Camera
Result
```

### Phase 3 — Camera

```text
getUserMedia
Countdown
Capture
Flip Camera
Retake
```

### Phase 4 — Image Engine

```text
Canvas
Crop
Frame
Photo composition
PNG export
```

### Phase 5 — Polish

```text
Animations
Sticker
Micro-interactions
Responsive
Error states
Share API
```

---

## 26. Future Features

### V2

```text
More frames
Filters
Stickers
Text editor
Custom date
QR sharing
Gallery
```

### V3

```text
Cloud storage
Event mode
Custom event branding
Admin dashboard
Analytics
QR booth session
```

---

## 27. Future Architecture

MVP sengaja dibuat **client-side dan frame-driven** sehingga dapat dikembangkan menjadi platform photobooth untuk event, wedding, community, atau corporate.

Future architecture:

```text
                 Frontend
                    │
        ┌───────────┴───────────┐
        │                       │
     Camera                  Editor
        │                       │
        └───────────┬───────────┘
                    │
               Result Image
                    │
          ┌─────────┴─────────┐
          │                   │
       Download            Backend
                              │
                    ┌─────────┴─────────┐
                    │                   │
                 Storage             Session
```

Backend hanya diperlukan ketika fitur seperti cloud gallery, event mode, QR sharing, dan analytics mulai dibutuhkan.
