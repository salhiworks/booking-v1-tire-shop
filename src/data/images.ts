import { asset } from '@/lib/asset'

/**
 * Every photo on the site, in one place. Replace a file in public/images to change it everywhere.
 * All photos: Unsplash License (free for commercial use), shown in black and white so that orange is the
 * only colour on the site. Credits: README.md → "Photography".
 */
export interface SiteImage {
  src: string
  srcSet?: string
  alt: string
}

export const images = {
  tread: {
    src: asset('/images/tread.webp'),
    srcSet: `${asset('/images/tread-900.webp')} 900w, ${asset('/images/tread.webp')} 1920w`,
    alt: 'Close view of the tread blocks and grooves of a tire',
  },
  hands: { src: asset('/images/hands.webp'), alt: 'Gloved hands holding a tire against a tire machine' },
  tires: { src: asset('/images/tires.webp'), alt: 'A stack of tires and two more leaning beside it in the sun' },
} satisfies Record<string, SiteImage>
