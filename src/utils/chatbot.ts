import { ALLERGEN_KEYS, allergenLabel, type AllergenKey } from '../data/allergens'
import { DIETARY_LABELS, dietaryLabel, type DietaryKey } from '../data/dietary'
import type { Menu, MenuItem } from '../data/types'
import { findAllergenConflicts } from './allergies'
import { matchesDietary, normalizeText } from './filters'
import { formatPrice } from './menu'

export type BotIntent =
  | 'empty'
  | 'greeting'
  | 'safety'
  | 'staff'
  | 'hours'
  | 'payment'
  | 'order-help'
  | 'recommend'
  | 'dish'
  | 'dietary'
  | 'allergen'
  | 'ambiguous'
  | 'fallback'

export interface BotAnswer {
  intent: BotIntent
  paragraphs: string[]
}

export interface BotContext {
  menu: Menu
  declaredAllergens: readonly string[]
  hours: string
  payment: string
}

export interface ChatMessage {
  id: number
  from: 'bot' | 'user'
  paragraphs: string[]
}

export const MAX_QUESTION_LENGTH = 200
export const MAX_MESSAGES = 40

export const SAFETY_NOTE =
  'Esta información es orientativa y no cubre la contaminación cruzada en cocina. Si tu alergia es grave, confirma con el personal.'

export const SAFETY_REPLY =
  'No puedo confirmar que un plato sea seguro para ti. Solo conozco lo que declara el menú, que no cubre la contaminación cruzada en cocina. Si tu alergia es grave, habla con el personal antes de pedir.'

export const HELP_TEXT =
  'Puedo contarte qué lleva cada plato, qué alérgenos declara el menú, qué opciones son veganas o sin gluten, el horario y cómo hacer el pedido.'

export const SUGGESTED_QUESTIONS = [
  '¿Qué lleva el ajiaco?',
  '¿Cuál es el horario?',
  'Platos sin gluten',
  '¿Qué platos tienen maní?',
  '¿Qué me recomiendas?',
]

export const INITIAL_MESSAGES: ChatMessage[] = [
  {
    id: 1,
    from: 'bot',
    paragraphs: [
      '¡Hola! Soy el asistente del menú.',
      HELP_TEXT,
      'No puedo confirmar que un plato sea seguro para tu alergia: para eso, habla con el personal.',
    ],
  },
]

const EPSILON = 1e-9
const STOPWORDS = new Set(['del', 'las', 'los', 'con', 'una', 'por', 'para'])

// Every pattern below is applied to normalized text: lowercase, without accents
const GREETING = /^\W*(hola|buenas|buenos dias|buen dia|buenas tardes|buenas noches|hey|saludos)\b/
const SAFETY =
  /\b(seguro|segura|seguros|seguras|apto|apta|aptos|aptas|puedo comer|puedo tomar|me hace dano|me hara dano|me cae mal|trazas|contaminacion|cruzada|celiaco|celiaca|celiaquia|anafilaxia|anafilactico|reaccion|riesgo|garantia|garantiza|garantizan|grave|graves|severa|severo)\b/
const STAFF = /\b(mesero|mesera|camarero|camarera|personal|humano|persona|ayuda|ayudar)\b/
const HOURS =
  /\b(horario|horarios|hora|horas|abren|abre|abierto|abiertos|cierran|cierra|atienden|atencion)\b/
const PAYMENT = /\b(pago|pagar|paga|cuenta|tarjeta|efectivo|propina|cobran|cobrar)\b/
const ORDER_HELP = /\bcomo (pido|pedir|ordeno|ordenar|hago|funciona|se pide|se ordena)\b/
const RECOMMEND =
  /\b(recomiend\w*|recomend\w*|sugier\w*|sugerenc\w*|especialidad|que pido|que pedir)\b/
const NEGATION =
  /\b(sin|libre|libres|no tiene|no tienen|no contiene|no contienen|no lleva|no llevan)\b/

const ALLERGEN_ALIASES: Record<AllergenKey, string[]> = {
  gluten: ['gluten', 'trigo'],
  crustaceans: [
    'crustaceo',
    'crustaceos',
    'camaron',
    'camarones',
    'langostino',
    'langostinos',
    'cangrejo',
  ],
  eggs: ['huevo', 'huevos'],
  fish: ['pescado', 'pescados', 'pez'],
  peanuts: ['mani', 'manies', 'cacahuate', 'cacahuates', 'cacahuete', 'cacahuetes'],
  soybeans: ['soya', 'soja'],
  milk: ['leche', 'leches', 'lacteo', 'lacteos', 'lactosa'],
  tree_nuts: [
    'frutos secos',
    'nuez',
    'nueces',
    'almendra',
    'almendras',
    'avellana',
    'avellanas',
    'maranon',
  ],
  celery: ['apio'],
  mustard: ['mostaza'],
  sesame: ['sesamo', 'ajonjoli'],
  sulphites: ['sulfito', 'sulfitos'],
  lupin: ['altramuz', 'altramuces'],
  molluscs: ['molusco', 'moluscos', 'calamar', 'calamares', 'mejillon', 'mejillones', 'pulpo'],
}

function wordsOf(text: string): string[] {
  return normalizeText(text)
    .split(/[^a-z0-9]+/)
    .filter(Boolean)
}

// "empanadas" and "empanada" are the same word
function singular(word: string): string {
  return word.length > 3 && word.endsWith('s') ? word.slice(0, -1) : word
}

function nameWords(item: MenuItem): Set<string> {
  return new Set(
    wordsOf(item.name)
      .filter((word) => word.length >= 3 && !STOPWORDS.has(word))
      .map(singular),
  )
}

interface DishMatch {
  item: MenuItem
  score: number
  matched: Set<string>
}

// A word found in several dish names weighs less than one found in a single name
function scoreDishes(questionWords: ReadonlySet<string>, items: readonly MenuItem[]): DishMatch[] {
  const names = items.map(nameWords)
  const frequency = new Map<string, number>()
  for (const words of names) {
    for (const word of words)
      frequency.set(word, ((frequency.get(word) as number | undefined) ?? 0) + 1)
  }

  return items
    .map((item, index) => {
      const matched = new Set([...names[index]].filter((word) => questionWords.has(word)))
      const score = [...matched].reduce((sum, word) => sum + 1 / (frequency.get(word) as number), 0)
      return { item, score, matched }
    })
    .filter((match) => match.score > 0)
    .sort((a, b) => b.score - a.score)
}

function topMatches(matches: readonly DishMatch[]): DishMatch[] {
  if (matches.length === 0) return []
  const best = matches[0].score
  return matches.filter((match) => Math.abs(match.score - best) < EPSILON)
}

function containsPhrase(text: string, phrase: string): boolean {
  return new RegExp(`(^|[^a-z0-9])${phrase}([^a-z0-9]|$)`).test(text)
}

function detectAllergens(text: string): AllergenKey[] {
  return ALLERGEN_KEYS.filter((key) =>
    ALLERGEN_ALIASES[key].some((alias) => containsPhrase(text, alias)),
  )
}

function detectDietary(text: string): DietaryKey[] {
  const found: DietaryKey[] = []
  if (/\bvegan[oa]s?\b/.test(text)) found.push('vegan')
  if (/\bvegetarian[oa]s?\b/.test(text)) found.push('vegetarian')
  if (/\b(sin gluten|libre de gluten|gluten free|sin tacc)\b/.test(text)) found.push('gluten_free')
  return found
}

function labelList(keys: readonly string[]): string {
  return keys.map(allergenLabel).join(', ')
}

function declaredLine(item: MenuItem): string {
  return item.allergens.length > 0
    ? `Para ${item.name}, el menú declara: ${labelList(item.allergens)}.`
    : `Para ${item.name}, el menú no declara alérgenos.`
}

function conflictWarning(item: MenuItem, declared: readonly string[]): string[] {
  const conflicts = findAllergenConflicts(item.allergens, declared)
  return conflicts.length > 0
    ? [`⚠️ ${item.name} contiene ${labelList(conflicts)}, que marcaste como alergia.`]
    : []
}

function answerDish(item: MenuItem, declared: readonly string[]): string[] {
  const lines = [
    ...conflictWarning(item, declared),
    `${item.name} (${formatPrice(item.price)}): ${item.description}`,
  ]
  if (!item.available) lines.push('Ahora mismo está agotado.')
  if (item.dietary.length > 0)
    lines.push(`Etiquetas: ${item.dietary.map(dietaryLabel).join(', ')}.`)
  lines.push(declaredLine(item), SAFETY_NOTE)
  return lines
}

function answerDishAllergens(item: MenuItem, keys: readonly AllergenKey[]): string[] {
  const lines = keys.map((key) =>
    item.allergens.includes(key)
      ? `Según el menú, ${item.name} declara ${allergenLabel(key)}.`
      : `El menú no lista ${allergenLabel(key)} entre los alérgenos de ${item.name}, pero eso no descarta trazas.`,
  )
  return [...lines, SAFETY_NOTE]
}

function answerAllergens(keys: readonly AllergenKey[], menu: Menu, negated: boolean): string[] {
  const available = menu.items.filter((item) => item.available)
  const lines = keys.map((key) => {
    const names = available.filter((item) => item.allergens.includes(key)).map((item) => item.name)
    return names.length > 0
      ? `Platos que declaran ${allergenLabel(key)}: ${names.join(', ')}.`
      : `Ningún plato disponible declara ${allergenLabel(key)} en el menú.`
  })
  if (negated) {
    lines.push(
      'No puedo darte una lista de platos "sin" un alérgeno, porque no puedo garantizarlo: el menú solo indica lo que declara y no cubre la contaminación cruzada.',
    )
  }
  lines.push(
    'Recuerda que con el botón Editar puedes actualizar tus alergias y cada plato mostrará un aviso cuando coincida.',
    SAFETY_NOTE,
  )
  return lines
}

function answerDietary(tags: readonly DietaryKey[], menu: Menu): string[] {
  const names = menu.items
    .filter((item) => item.available && tags.every((tag) => matchesDietary(item, tag)))
    .map((item) => item.name)
  const label = tags.map((tag) => DIETARY_LABELS[tag]).join(' y ')
  const head =
    names.length > 0
      ? `Platos disponibles etiquetados como ${label}: ${names.join(', ')}.`
      : `No encontré platos disponibles etiquetados como ${label}.`
  return [
    head,
    `Las etiquetas son una guía: un plato vegano o sin gluten puede contener otros alérgenos. ${SAFETY_NOTE}`,
  ]
}

function answerRecommend(context: BotContext): string[] {
  const { menu, declaredAllergens } = context
  const picks = menu.categories.flatMap((category) => {
    const item = menu.items.find(
      (candidate) =>
        candidate.category === category.id &&
        candidate.available &&
        findAllergenConflicts(candidate.allergens, declaredAllergens).length === 0,
    )
    return item ? [`${category.name}: ${item.name}`] : []
  })
  if (picks.length === 0) {
    return ['No encontré sugerencias disponibles con tus alergias. Consulta con el personal.']
  }
  const lines = [`Algunas ideas del menú: ${picks.join('; ')}.`]
  if (declaredAllergens.length > 0) {
    lines.push(
      `Dejé fuera los platos que contienen ${labelList(declaredAllergens)}, que marcaste como alergia.`,
    )
  }
  lines.push(SAFETY_NOTE)
  return lines
}

export function answerQuestion(question: string, context: BotContext): BotAnswer {
  const text = normalizeText(question)
  const words = wordsOf(question)

  if (words.length === 0) {
    return { intent: 'empty', paragraphs: ['Escribe una pregunta o elige una de las sugeridas.'] }
  }
  if (GREETING.test(text) && words.length <= 3) {
    return { intent: 'greeting', paragraphs: ['¡Hola! Soy el asistente del menú.', HELP_TEXT] }
  }

  const top = topMatches(scoreDishes(new Set(words.map(singular)), context.menu.items))
  const dish = top.length === 1 ? top[0] : null
  // The words of the dish name are not an allergen question ("torta de tres leches")
  const allergens = detectAllergens(
    dish ? words.filter((word) => !dish.matched.has(singular(word))).join(' ') : text,
  )

  if (SAFETY.test(text)) {
    const lines = dish
      ? [...conflictWarning(dish.item, context.declaredAllergens), declaredLine(dish.item)]
      : []
    return { intent: 'safety', paragraphs: [SAFETY_REPLY, ...lines] }
  }
  if (STAFF.test(text)) {
    return {
      intent: 'staff',
      paragraphs: [
        'Para hablar con una persona del restaurante, avisa a un miembro del personal. En esta demo el asistente no puede enviar el aviso.',
      ],
    }
  }
  if (HOURS.test(text))
    return { intent: 'hours', paragraphs: [`Nuestro horario: ${context.hours}`] }
  if (PAYMENT.test(text)) return { intent: 'payment', paragraphs: [context.payment] }
  if (ORDER_HELP.test(text)) {
    return {
      intent: 'order-help',
      paragraphs: [
        'Declara tus alergias, elige tus platos en el menú, ajusta cantidades y notas en "Ver pedido" y toca "Enviar pedido".',
        'Para enviar el pedido necesitas haber escaneado el código QR de tu mesa.',
      ],
    }
  }
  if (RECOMMEND.test(text)) return { intent: 'recommend', paragraphs: answerRecommend(context) }

  if (dish) {
    return {
      intent: 'dish',
      paragraphs:
        allergens.length > 0
          ? answerDishAllergens(dish.item, allergens)
          : answerDish(dish.item, context.declaredAllergens),
    }
  }

  const tags = detectDietary(text)
  if (tags.length > 0) return { intent: 'dietary', paragraphs: answerDietary(tags, context.menu) }
  if (allergens.length > 0) {
    return {
      intent: 'allergen',
      paragraphs: answerAllergens(allergens, context.menu, NEGATION.test(text)),
    }
  }
  if (top.length > 1) {
    const names = top.slice(0, 4).map((match) => match.item.name)
    return {
      intent: 'ambiguous',
      paragraphs: [`¿A cuál te refieres? Encontré: ${names.join(', ')}.`],
    }
  }
  return { intent: 'fallback', paragraphs: ['No entendí tu pregunta.', HELP_TEXT] }
}

export function addExchange(
  messages: readonly ChatMessage[],
  question: string,
  answer: BotAnswer,
): ChatMessage[] {
  const nextId = messages.reduce((max, message) => Math.max(max, message.id), 0) + 1
  const exchange: ChatMessage[] = [
    { id: nextId, from: 'user', paragraphs: [question.trim().slice(0, MAX_QUESTION_LENGTH)] },
    { id: nextId + 1, from: 'bot', paragraphs: answer.paragraphs },
  ]
  return [...messages, ...exchange].slice(-MAX_MESSAGES)
}
