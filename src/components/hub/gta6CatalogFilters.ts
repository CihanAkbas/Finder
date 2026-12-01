import { vehicleClass, weaponClass } from '@/i18n/catalog'
import { ratings, weaponSpecs, type CatalogValues, type Kind, type TableRow } from './Gta6CatalogTable'

type Locale = 'en' | 'tr'
type Field = [id: string, tr: string, en: string, input?: 'search']

const weaponMakes = [
  'ADB', 'BZI', 'Deever Tech', 'Duke Arms', 'Fairview', 'Fortune & Son', 'Girardi', 'Goodwin',
  'Hawk & Little', 'Hillinger', 'Klose', 'Kozlov', 'Mason & Keen', 'Schlamm', 'Scorpio',
  'Shrewsbury', 'Vom Feuer', 'Wortham', 'Zhang Wu',
]

export function weaponMake(name: string) {
  return weaponMakes.find(make => name.toLowerCase().startsWith(make.toLowerCase() + ' '))
}

export const filterFields: Record<Kind, Field[]> = {
  vehicles: [
    ['maker', 'Üretici', 'Manufacturer'], ['set', 'Özel araç seti', 'Standout set'],
    ['real', 'Gerçek araç', 'Real-life vehicle', 'search'], ['registration', 'Kayıt durumu', 'Can be registered'],
    ['security', 'Güvenlik', 'Security'], ['access', 'Erişim', 'Access'], ['tracker', 'Takip cihazı', 'Tracker'],
    ['storage', 'Depolama', 'Storage'], ['registrationCost', 'Kayıt ücreti', 'Registration cost'],
  ],
  weapons: [
    ['maker', 'Üretici', 'Manufacturer'], ['type', 'Silah türü', 'Weapon type'],
    ['real', 'Gerçek silah', 'Real-life weapon', 'search'],
  ],
  animals: [
    ['habitat', 'Yaşam alanı', 'Habitat'], ['size', 'Boyut', 'Size'], ['recommended', 'Önerilen silah', 'Recommended weapon'],
  ],
}

const byName: Field = ['name', 'Ad', 'Name']
export const sortFields: Record<Kind, Field[]> = {
  vehicles: [byName, ['maker', 'Üretici', 'Manufacturer'], ['speed', 'Hız puanı', 'Speed rating'], ['topSpeed', 'Azami hız', 'Top speed'],
    ['offRoad', 'Arazi', 'Off-road'], ['road', 'Asfalt', 'Road'], ['registrationCost', 'Kayıt ücreti', 'Registration cost']],
  weapons: [byName, ['maker', 'Üretici', 'Manufacturer'], ['damage', 'Hasar', 'Damage'], ['handling', 'Kullanım', 'Handling'],
    ['accuracy', 'İsabet', 'Accuracy'], ['range', 'Menzil', 'Range'], ['magazine', 'Şarjör', 'Magazine'], ['price', 'Fiyat', 'Price']],
  animals: [byName, ['category', 'Tür', 'Type'], ['habitat', 'Yaşam alanı', 'Habitat'], ['region', 'Bölge', 'Region']],
}

export function catalogValues(row: TableRow, kind: Kind, locale: Locale): CatalogValues {
  const values = { ...row.metadata }
  if (locale === 'tr') {
    const groups: Record<string, string> = {
      Birds: 'Kuşlar', Fishing: 'Balıkçılık', Hunting: 'Avcılık', Rare: 'Nadir', Aquatic: 'Su canlıları', Mammals: 'Memeliler',
      'Cats & Dogs': 'Kedi ve köpekler', Other: 'Diğer', 'Reptiles & Amphibians': 'Sürüngen ve iki yaşamlılar',
    }
    const translate = (category: string) => kind === 'vehicles' ? vehicleClass(locale, category)
      : kind === 'weapons' ? weaponClass(locale, category) : groups[category] ?? category
    if (Array.isArray(values.category)) values.category = values.category.map(translate)
    else if (typeof values.category === 'string') values.category = translate(values.category)
  }
  const entry = row.entry
  const vehicle = entry && 'topSpeedKmh' in entry ? entry : undefined
  const weapon = entry && !('topSpeedKmh' in entry) ? entry : undefined
  const title = row.title.toLowerCase().replace(/[^a-z0-9]/g, '')
  const notes = [vehicle?.note, ...row.pins.map(pin => pin.description)].filter(Boolean).join('\n')
  const field = (label: string) => notes.match(new RegExp('(?:^|\\n|\\. )' + label + ':\\s*([^\\n]+)', 'i'))?.[1].split('. ')[0].trim()
  const number = (value?: string) => value && /^\$?[\d,]+$/.test(value) ? Number(value.replace(/[^\d]/g, '')) : undefined
  if (kind === 'vehicles') {
    const stats = ratings[title]
    const registrationCost = number(field('Cost to Register'))
    return {
      maker: vehicle?.manufacturer || stats?.[0], category: vehicle?.class ? vehicleClass(locale, vehicle.class) : stats ? vehicleClass(locale, 'Super') : undefined,
      real: stats?.[1] || field('Based On'), set: field('Standout Set'), registration: field('Can Be Registered') || (registrationCost !== undefined ? (locale === 'tr' ? 'Kaydedilebilir' : 'Can be registered') : undefined),
      security: field('Security'), access: field('Access'), tracker: field('Tracker'), storage: number(field('Storage')),
      registrationCost, speed: stats?.[2], topSpeed: vehicle?.topSpeedKmh || undefined, offRoad: stats?.[3], road: stats?.[4], ...values,
    }
  }
  if (kind === 'weapons') {
    const specs = weaponSpecs[title]
    return {
      maker: field('Manufacturer') || field('Make') || weaponMake(row.title), category: weapon?.class ? weaponClass(locale, weapon.class) : undefined,
      real: field('Based On'), damage: specs?.[0] ?? (weapon?.damage || undefined), magazine: weapon?.magazine || weapon?.clipSize || undefined,
      price: specs?.[1] ?? (weapon?.price || undefined), ...values,
    }
  }
  const category = row.pins[0]?.category
  return {
    category: category === 'mg-29099' ? (locale === 'tr' ? 'Balık avı' : 'Fishing')
      : category === 'community-hunting' ? (locale === 'tr' ? 'Avlanma alanı' : 'Hunting area')
        : (locale === 'tr' ? 'Özel hayvan' : 'Unique animal'),
    habitat: field('Habitat'), size: field('Animal Size') || field('Size'), recommended: field('Recommended Weapon'),
    region: row.pins[0]?.description.split('\n')[0].split(' · ')[1], ...values,
  }
}
