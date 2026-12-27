import { useEffect, useRef } from 'react'

// Sample the brace glyphs once. Only the light travelling through the strands moves.
export default function Beam() {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = ref.current!
    const ctx = canvas.getContext('2d')!
    const layer = document.createElement('canvas')
    layer.width = canvas.width = 1600
    layer.height = canvas.height = 1000
    const g = layer.getContext('2d')!
    g.scale(2, 2)
    let seed = 5
    const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647
    g.globalCompositeOperation = 'lighter'
    for (let i = 0; i < 1850; i++) {
      const x = rand() * 800,
        y = rand() * 500
      g.fillStyle = 'rgba(91,146,255,' + rand() ** 3 + ')'
      g.fillRect(x, y, rand() * 2, 1.3)
    }
    const paths = Array.from({ length: 180 }, (_, i) => {
      const path = new Path2D()
      const offset = (rand() - 0.5) * 2
      const phase = rand() * 6.28
      const y = (x: number) => {
        const t = (x - 397) / 390
        return (
          250 +
          (11 + 173 * t * t) * offset +
          Math.sin(x / 80 + phase) * 52 * t +
          53 * t * Math.sin(x / 94 + i * 0.018) +
          8 * Math.sin(x / 45 + phase)
        )
      }
      for (let x = 0; x <= 800; x += 3) path.lineTo(x, y(x))
      g.strokeStyle = i % 4 ? 'rgba(31,77,254,.32)' : 'rgba(79,149,255,.54)'
      g.lineWidth = rand() * 0.95
      g.stroke(path)
      return y
    })
    for (const radius of [205, 90, 38, 12]) {
      g.save()
      g.translate(405, 250)
      g.scale(420 / radius, 1)
      const glow = g.createRadialGradient(0, 0, 0, 0, 0, radius)
      glow.addColorStop(0, '#286bff99')
      glow.addColorStop(1, '#0034ff00')
      g.fillStyle = glow
      g.fillRect(-radius, -radius, radius * 2, radius * 2)
      g.restore()
    }
    // Mirrored cubic curves form a pair of luminous, perforated braces.
    for (const side of [-1, 1])
      for (const half of [-1, 1]) {
        g.save()
        g.translate(393, 250)
        g.scale(side, half)
        const shape = new Path2D(
          'M 37 152 C 144 152 71 34 139 21 L 139 -1 L 50 -1 C 95 18 34 113 37 113 Z',
        )
        const brace = new Path2D(
          'M 37 152 C 153 152 67 27 139 18 L139 -1 L74 -1 C 40 26 100 115 37 115 Z',
        )
        g.shadowColor = '#296aff'
        g.shadowBlur = 34
        g.fillStyle = '#3265ff'
        g.fill(brace)
        g.shadowBlur = 0
        g.clip(brace)
        for (let x = 36; x < 143; x += 3.6)
          for (let y = 0; y < 155; y += 3.6) {
            g.fillStyle = g.isPointInPath(
              shape,
              2 * (393 + side * x),
              2 * (250 + half * y),
            )
              ? '#d4eaff'
              : '#73aaff'
            g.beginPath()
            g.arc(x, y, 1.12 + rand() * 0.65, 0, Math.PI * 2)
            g.fill()
          }
        g.restore()
      }
    const sparks = paths.map((y) => ({
      y,
      start: rand() * 800,
      speed: 0.04 + rand() * 0.13,
    }))
    const reduce = matchMedia('(prefers-reduced-motion: reduce)')
    let frame = 0
    function draw(time: number) {
      ctx.clearRect(0, 0, 1600, 1000)
      ctx.drawImage(layer, 0, 0)
      ctx.fillStyle = '#c9edff'
      for (const p of sparks) {
        const x = (p.start + p.speed * time) % 800
        ctx.fillRect(2 * x, 2 * p.y(x), p.speed * 64, 2)
      }
      if (!reduce.matches) frame = requestAnimationFrame(draw)
    }
    const observer = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame)
      if (entry.isIntersecting) draw(performance.now())
    })
    observer.observe(canvas)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [])
  return <canvas ref={ref} aria-hidden="true" />
}
