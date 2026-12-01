'use client'

import Image from 'next/image'
import { useState } from 'react'

type Props = {
  src: string
  alt: string
  width: number
  height: number
  className?: string
  fallback?: string
}

export function Gta6CatalogPhoto({ src, alt, width, height, className, fallback }: Props) {
  const [failed, setFailed] = useState(false)
  if (failed) return fallback ? <span className={className}>{fallback}</span> : null

  return <Image src={src} alt={alt} width={width} height={height}
    onError={() => setFailed(true)} className={className} />
}
