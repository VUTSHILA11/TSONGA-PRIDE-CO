export type Colour = 'Black' | 'Pink' | 'White'

export type Product = {
  id: string
  name: string
  subtitle: string
  price: number
  color: Colour
  sizes: string[]
  front: string
  back: string
  tag: string
  popularity: number
  created: number
  description: string
}

const image = (name: string) => `${import.meta.env.BASE_URL}images/${name}.jpg`

export const products: Product[] = [
  {
    id: 'classic-black-tee',
    name: 'The Cosmic Dice Tee',
    subtitle: 'A full-back graphic inspired by the dice still rolling.',
    price: 599,
    color: 'Black',
    sizes: ['S', 'M', 'L', 'XL'],
    front: image('BlackFront'),
    back: image('BlackBack'),
    tag: 'GRAPHIC TEE',
    popularity: 100,
    created: 4,
    description: 'A black tee with a Tsonga Pride chest mark and a full-back cosmic dice illustration.',
  },
  {
    id: 'dice-roll-tee',
    name: 'The Still Rolling Tee',
    subtitle: 'A full-back design about keeping faith in the roll.',
    price: 499,
    color: 'Black',
    sizes: ['M', 'L', 'XL', '2XL'],
    front: image('BlackFront1'),
    back: image('BlackBack1'),
    tag: 'GRAPHIC TEE',
    popularity: 82,
    created: 3,
    description: 'A black tee with a Tsonga Pride chest mark and a full-back dice illustration.',
  },
  {
    id: 'soft-life-pink-tee',
    name: 'The Soft Life Tee',
    subtitle: 'A simple Tsonga Pride chest mark in soft pink.',
    price: 499,
    color: 'Pink',
    sizes: ['S', 'M', 'L'],
    front: image('PinkFront'),
    back: image('PinkBack'),
    tag: 'NEW ARRIVAL',
    popularity: 76,
    created: 2,
    description: 'A pink tee with a small Tsonga Pride chest print and a clean back.',
  },
  {
    id: 'everyday-white-tee',
    name: 'The Everyday Tee',
    subtitle: 'A white everyday tee with our signature chest mark.',
    price: 499,
    color: 'White',
    sizes: ['S', 'L', 'XL', '2XL'],
    front: image('WhiteFront'),
    back: image('WhiteBack'),
    tag: 'JUST LANDED',
    popularity: 69,
    created: 1,
    description: 'A white tee with a small Tsonga Pride chest print and a clean back.',
  },
]

export const colourHex: Record<Colour, string> = {
  Black: '#171717',
  Pink: '#e9a9bb',
  White: '#f1efeb',
}

export const money = (amount: number) =>
  new Intl.NumberFormat('en-ZA', { style: 'currency', currency: 'ZAR', maximumFractionDigits: 0 }).format(amount)
