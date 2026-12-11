import { describe, expect, it } from 'vitest'
import { ALLERGEN_KEYS, allergenLabel } from '../data/allergens'
import { menu as realMenu } from '../data/catalog'
import type { Menu, MenuItem } from '../data/types'
import {
  HELP_TEXT,
  INITIAL_MESSAGES,
  MAX_MESSAGES,
  MAX_QUESTION_LENGTH,
  SAFETY_NOTE,
  SAFETY_REPLY,
  SUGGESTED_QUESTIONS,
  addExchange,
  answerQuestion,
  type BotAnswer,
  type BotContext,
  type BotIntent,
} from './chatbot'

function dish(overrides: Partial<MenuItem> & Pick<MenuItem, 'id' | 'name'>): MenuItem {
  return {
    description: '',
    price: 10000,
    category: 'fuertes',
    image: '',
    dietary: [],
    allergens: [],
    available: true,
    ...overrides,
  }
}

const menu: Menu = {
  categories: [
    { id: 'entradas', name: 'Entradas' },
    { id: 'fuertes', name: 'Platos fuertes' },
    { id: 'postres', name: 'Postres' },
  ],
  items: [
    dish({
      id: 'ajiaco',
      name: 'Ajiaco santafereño',
      description: 'Sopa de tres papas con pollo.',
      price: 32000,
      dietary: ['gluten_free'],
      allergens: ['milk'],
    }),
    dish({
      id: 'empanadas',
      name: 'Empanadas de pipián',
      description: 'Maíz relleno de papa.',
      price: 14000,
      category: 'entradas',
      dietary: ['vegan', 'gluten_free'],
      allergens: ['peanuts'],
    }),
    dish({
      id: 'cazuela-mar',
      name: 'Cazuela de mariscos',
      allergens: ['crustaceans', 'molluscs', 'fish'],
    }),
    dish({ id: 'cazuela-veg', name: 'Cazuela de fríjoles', dietary: ['vegan', 'gluten_free'] }),
    dish({
      id: 'tres-leches',
      name: 'Torta de tres leches',
      category: 'postres',
      dietary: ['vegetarian'],
      allergens: ['gluten', 'milk', 'eggs'],
    }),
    dish({
      id: 'arroz',
      name: 'Arroz con leche',
      category: 'postres',
      dietary: ['vegetarian', 'gluten_free'],
      allergens: ['milk'],
    }),
    dish({
      id: 'pan',
      name: 'Pan de ajonjolí',
      category: 'entradas',
      dietary: ['vegan'],
      allergens: ['sesame'],
      available: false,
    }),
  ],
}

const context: BotContext = {
  menu,
  declaredAllergens: [],
  hours: 'Todos los días, de 12:00 m. a 10:00 p. m.',
  payment: 'El pago se hace con el personal. Esta app no cobra.',
}

function ask(question: string, overrides: Partial<BotContext> = {}): BotAnswer {
  return answerQuestion(question, { ...context, ...overrides })
}

const textOf = (answer: BotAnswer) => answer.paragraphs.join(' ')

describe('basics', () => {
  it('asks for a question when the text is empty', () => {
    expect(ask('').intent).toBe('empty')
    expect(ask('   ').intent).toBe('empty')
    expect(ask('¿?').intent).toBe('empty')
  })

  it('greets and explains what it can do', () => {
    expect(ask('Hola').intent).toBe('greeting')
    expect(ask('¡Hola buenas!').intent).toBe('greeting')
    expect(textOf(ask('Hola'))).toContain(HELP_TEXT)
  })

  it('does not treat a greeting followed by a question as only a greeting', () => {
    expect(ask('Hola, ¿qué lleva el ajiaco?').intent).toBe('dish')
  })

  it('admits when it does not understand', () => {
    for (const question of ['¿Cuál es la capital de Francia?', 'asdf']) {
      const answer = ask(question)
      expect(answer.intent).toBe('fallback')
      expect(textOf(answer)).toContain('No entendí')
      expect(textOf(answer)).toContain(HELP_TEXT)
    }
  })
})

describe('dish questions', () => {
  it('describes a dish with price, tags and declared allergens', () => {
    const answer = ask('¿Qué lleva el ajiaco?')
    const text = textOf(answer)
    expect(answer.intent).toBe('dish')
    expect(text).toContain('Ajiaco santafereño ($32.000): Sopa de tres papas con pollo.')
    expect(text).toContain('Etiquetas: Sin gluten.')
    expect(text).toContain('Para Ajiaco santafereño, el menú declara: Lácteos.')
    expect(text).toContain(SAFETY_NOTE)
  })

  it('ignores case and accents', () => {
    expect(ask('AJIACO').intent).toBe('dish')
    expect(ask('empanadas de pipian').intent).toBe('dish')
  })

  it('understands singular and plural', () => {
    expect(textOf(ask('¿Cuánto cuestan las empanadas?'))).toContain('$14.000')
    expect(ask('empanada').intent).toBe('dish')
  })

  it('says when the menu declares no allergens for a dish', () => {
    expect(textOf(ask('¿Qué lleva la cazuela de fríjoles?'))).toContain(
      'Para Cazuela de fríjoles, el menú no declara alérgenos.',
    )
  })

  it('does not show tags when the dish has none', () => {
    expect(textOf(ask('¿Qué lleva la cazuela de mariscos?'))).not.toContain('Etiquetas')
  })

  it('says when a dish is sold out', () => {
    const answer = ask('¿Qué lleva el pan de ajonjolí?')
    expect(answer.intent).toBe('dish')
    expect(textOf(answer)).toContain('agotado')
  })

  it('warns first when the dish contains a declared allergen', () => {
    const answer = ask('¿Qué lleva el ajiaco?', { declaredAllergens: ['milk'] })
    expect(answer.paragraphs[0]).toContain('⚠️ Ajiaco santafereño contiene Lácteos')
  })

  it('does not confuse a dish named after an allergen with an allergen question', () => {
    const answer = ask('¿Qué lleva la torta de tres leches?')
    expect(answer.intent).toBe('dish')
    expect(textOf(answer)).toContain(
      'Para Torta de tres leches, el menú declara: Gluten, Lácteos, Huevos.',
    )
  })

  it('asks which dish when several match equally', () => {
    const answer = ask('cazuela')
    expect(answer.intent).toBe('ambiguous')
    expect(textOf(answer)).toContain('Cazuela de mariscos')
    expect(textOf(answer)).toContain('Cazuela de fríjoles')
  })
})

describe('a dish and an allergen in the same question', () => {
  it('says what the menu declares', () => {
    const answer = ask('¿El ajiaco tiene leche?')
    expect(answer.intent).toBe('dish')
    expect(textOf(answer)).toContain('Según el menú, Ajiaco santafereño declara Lácteos.')
  })

  it('never says a dish is free of an allergen, only that the menu does not list it', () => {
    const text = textOf(ask('¿El ajiaco tiene maní?'))
    expect(text).toContain('El menú no lista Maní entre los alérgenos de Ajiaco santafereño')
    expect(text).toContain('no descarta trazas')
  })

  it('answers about several allergens at once', () => {
    const text = textOf(ask('¿La cazuela de mariscos tiene camarón o pescado?'))
    expect(text).toContain('declara Crustáceos')
    expect(text).toContain('declara Pescado')
  })
})

describe('allergen questions without a dish', () => {
  it('lists the available dishes that declare the allergen', () => {
    const answer = ask('¿Qué platos tienen maní?')
    expect(answer.intent).toBe('allergen')
    expect(textOf(answer)).toContain('Platos que declaran Maní: Empanadas de pipián.')
  })

  it('lists every dish that declares it, in menu order', () => {
    expect(textOf(ask('¿Qué platos tienen leche?'))).toContain(
      'Platos que declaran Lácteos: Ajiaco santafereño, Torta de tres leches, Arroz con leche.',
    )
  })

  it('says when no dish declares the allergen', () => {
    expect(textOf(ask('¿Qué platos tienen apio?'))).toContain(
      'Ningún plato disponible declara Apio en el menú.',
    )
  })

  it('ignores sold out dishes', () => {
    expect(textOf(ask('¿Qué platos tienen sésamo?'))).toContain(
      'Ningún plato disponible declara Sésamo en el menú.',
    )
  })

  it('answers about several allergens', () => {
    const text = textOf(ask('¿Qué platos tienen maní o huevo?'))
    expect(text).toContain('Platos que declaran Maní: Empanadas de pipián.')
    expect(text).toContain('Platos que declaran Huevos: Torta de tres leches.')
  })

  it.each(['¿Qué platos no tienen maní?', '¿Hay platos sin maní?'])(
    'refuses to list "free of" dishes for: %s',
    (question) => {
      const answer = ask(question)
      expect(answer.intent).toBe('allergen')
      expect(textOf(answer)).toContain('No puedo darte una lista')
      expect(textOf(answer)).not.toContain('Ajiaco')
    },
  )
})

describe('dietary questions', () => {
  it('lists vegan dishes', () => {
    const answer = ask('Platos veganos')
    expect(answer.intent).toBe('dietary')
    expect(textOf(answer)).toContain('Empanadas de pipián')
    expect(textOf(answer)).toContain('Cazuela de fríjoles')
    expect(textOf(answer)).not.toContain('Ajiaco')
  })

  it('lists gluten free dishes', () => {
    const text = textOf(ask('¿Hay algo sin gluten?'))
    expect(text).toContain('Ajiaco santafereño')
    expect(text).not.toContain('Torta de tres leches')
  })

  it('includes vegan dishes when asking for vegetarian', () => {
    const text = textOf(ask('opciones vegetarianas'))
    expect(text).toContain('Torta de tres leches')
    expect(text).toContain('Empanadas de pipián')
    expect(text).not.toContain('Ajiaco')
  })

  it('combines tags', () => {
    const text = textOf(ask('veganos sin gluten'))
    expect(text).toContain('etiquetados como Vegano y Sin gluten')
    expect(text).toContain('Empanadas de pipián')
    expect(text).not.toContain('Arroz con leche')
  })

  it('leaves out sold out dishes', () => {
    expect(textOf(ask('Platos veganos'))).not.toContain('Pan de ajonjolí')
  })

  it('says when nothing matches', () => {
    const empty: Menu = { categories: [], items: [] }
    expect(textOf(ask('veganos', { menu: empty }))).toContain(
      'No encontré platos disponibles etiquetados como Vegano',
    )
  })

  it('warns that tags are only a guide', () => {
    expect(textOf(ask('Platos veganos'))).toContain('puede contener otros alérgenos')
  })
})

describe('restaurant information', () => {
  it('answers the opening hours', () => {
    expect(ask('¿Horario?').intent).toBe('hours')
    expect(ask('¿A qué hora abren?').intent).toBe('hours')
    expect(textOf(ask('¿Horario?'))).toContain(context.hours)
  })

  it('answers about payment', () => {
    const answer = ask('¿Puedo pagar con tarjeta?')
    expect(answer.intent).toBe('payment')
    expect(textOf(answer)).toContain(context.payment)
  })

  it('explains how to order', () => {
    expect(ask('¿Cómo hago el pedido?').intent).toBe('order-help')
  })

  it('points to the staff when asked for a person', () => {
    const answer = ask('Quiero hablar con un mesero')
    expect(answer.intent).toBe('staff')
    expect(textOf(answer)).toContain('personal')
  })
})

describe('recommendations', () => {
  it('suggests one available dish per category', () => {
    const answer = ask('¿Qué me recomiendas?')
    expect(answer.intent).toBe('recommend')
    expect(textOf(answer)).toContain('Algunas ideas del menú: Entradas: Empanadas de pipián')
  })

  it('leaves out dishes that contain a declared allergen and says so', () => {
    const text = textOf(ask('¿Qué me recomiendas?', { declaredAllergens: ['milk'] }))
    expect(text).not.toContain('Ajiaco')
    expect(text).not.toContain('Torta de tres leches')
    expect(text).not.toContain('Arroz con leche')
    expect(text).toContain('Dejé fuera los platos que contienen Lácteos')
  })

  it('says so when nothing fits the declared allergies', () => {
    const only: Menu = {
      categories: [{ id: 'fuertes', name: 'Platos fuertes' }],
      items: [dish({ id: 'a', name: 'Plato único', allergens: ['milk'] })],
    }
    expect(
      textOf(ask('¿Qué me recomiendas?', { menu: only, declaredAllergens: ['milk'] })),
    ).toContain('No encontré sugerencias')
  })
})

describe('safety', () => {
  it('never confirms that a dish is safe', () => {
    const answer = ask('¿Es seguro el ajiaco para mí?')
    expect(answer.intent).toBe('safety')
    expect(answer.paragraphs[0]).toBe(SAFETY_REPLY)
    expect(textOf(answer)).toContain('Para Ajiaco santafereño, el menú declara: Lácteos.')
  })

  it('sends the diner to the staff for medical conditions', () => {
    const answer = ask('Soy celíaco, ¿puedo comer la torta?')
    expect(answer.intent).toBe('safety')
    expect(textOf(answer)).toContain(
      'Para Torta de tres leches, el menú declara: Gluten, Lácteos, Huevos.',
    )
  })

  it('treats a severe allergy as a safety question', () => {
    expect(ask('Tengo una alergia grave').intent).toBe('safety')
  })

  it('warns about a conflicting dish inside the safety answer', () => {
    const answer = ask('¿Es seguro el ajiaco?', { declaredAllergens: ['milk'] })
    expect(answer.paragraphs[1]).toContain('⚠️')
  })

  it('never claims safety in any answer', () => {
    const forbidden =
      /\b(es|son) (seguro|segura|seguros|apto|apta)\b|puedes comer|sin riesgo|libre de alérgenos|no tiene alérgenos/i
    const questions = [
      '¿Qué lleva el ajiaco?',
      '¿El ajiaco tiene leche?',
      '¿El ajiaco tiene maní?',
      'Platos veganos',
      'Platos sin gluten',
      '¿Qué platos no tienen maní?',
      '¿Qué me recomiendas?',
      '¿Es seguro el ajiaco para mí?',
    ]
    for (const question of questions) {
      expect(textOf(ask(question, { declaredAllergens: ['peanuts'] })), question).not.toMatch(
        forbidden,
      )
    }
  })

  it('always includes the cross-contamination notice in answers about food', () => {
    const questions = [
      '¿Qué lleva el ajiaco?',
      '¿El ajiaco tiene leche?',
      '¿Qué platos tienen maní?',
      'Platos veganos',
      '¿Qué me recomiendas?',
      '¿Es seguro el ajiaco para mí?',
    ]
    for (const question of questions) {
      expect(textOf(ask(question)), question).toContain('contaminación cruzada')
    }
  })
})

describe('robustness', () => {
  it('always answers and never throws, whatever the text', () => {
    const strange = [
      '',
      '   ',
      '???',
      '[a-z]+(',
      '(((',
      'a'.repeat(5000),
      '🍕🍕🍕',
      'ñandú',
      '<script>alert(1)</script>',
      '\n\t',
    ]
    for (const question of strange) {
      expect(
        ask(question).paragraphs.length,
        JSON.stringify(question.slice(0, 20)),
      ).toBeGreaterThan(0)
    }
  })

  it('does not modify the menu', () => {
    const before = JSON.stringify(menu)
    ask('¿Qué lleva el ajiaco?')
    ask('Platos veganos')
    ask('¿Qué me recomiendas?', { declaredAllergens: ['milk'] })
    expect(JSON.stringify(menu)).toBe(before)
  })
})

describe('with the real menu', () => {
  const real = (question: string, declaredAllergens: string[] = []) =>
    answerQuestion(question, { ...context, menu: realMenu, declaredAllergens })

  it('gives a useful answer to every suggested question', () => {
    const useless: BotIntent[] = ['fallback', 'ambiguous', 'empty']
    for (const question of SUGGESTED_QUESTIONS) {
      expect(useless, question).not.toContain(real(question).intent)
    }
  })

  it('finds every dish by its own name', () => {
    for (const item of realMenu.items) {
      const answer = real(`¿Qué lleva ${item.name}?`)
      expect(answer.intent, item.name).toBe('dish')
      expect(textOf(answer), item.name).toContain(item.name)
    }
  })

  it('reports exactly what the menu declares, dish by dish and allergen by allergen', () => {
    for (const item of realMenu.items) {
      for (const key of ALLERGEN_KEYS) {
        const label = allergenLabel(key)
        const text = textOf(real(`¿${item.name} tiene ${label}?`))
        if (item.allergens.includes(key)) {
          expect(text, `${item.name} / ${key}`).toContain(`declara ${label}`)
        } else {
          expect(text, `${item.name} / ${key}`).not.toContain(`declara ${label}`)
          expect(text, `${item.name} / ${key}`).toContain('no descarta trazas')
        }
      }
    }
  })

  it('never recommends a dish that contains a declared allergen', () => {
    for (const key of ALLERGEN_KEYS) {
      const text = textOf(real('¿Qué me recomiendas?', [key]))
      for (const item of realMenu.items.filter((candidate) => candidate.allergens.includes(key))) {
        expect(text, `${key} / ${item.name}`).not.toContain(item.name)
      }
    }
  })
})

describe('addExchange', () => {
  const answer: BotAnswer = { intent: 'fallback', paragraphs: ['respuesta'] }

  it('starts with a welcome message from the bot', () => {
    expect(INITIAL_MESSAGES).toHaveLength(1)
    expect(INITIAL_MESSAGES[0].from).toBe('bot')
  })

  it('appends the question and the answer with consecutive ids', () => {
    expect(addExchange(INITIAL_MESSAGES, '¿Horario?', answer).slice(-2)).toEqual([
      { id: 2, from: 'user', paragraphs: ['¿Horario?'] },
      { id: 3, from: 'bot', paragraphs: ['respuesta'] },
    ])
  })

  it('trims and shortens a very long question', () => {
    const result = addExchange([], `  ${'a'.repeat(MAX_QUESTION_LENGTH + 50)}  `, answer)
    expect(result[0].paragraphs[0]).toHaveLength(MAX_QUESTION_LENGTH)
  })

  it('keeps only the most recent messages, with unique increasing ids', () => {
    let messages = INITIAL_MESSAGES
    for (let index = 0; index < MAX_MESSAGES; index++) {
      messages = addExchange(messages, `pregunta ${index}`, answer)
    }
    const ids = messages.map((message) => message.id)
    expect(messages).toHaveLength(MAX_MESSAGES)
    expect(new Set(ids).size).toBe(ids.length)
    expect([...ids].sort((a, b) => a - b)).toEqual(ids)
  })

  it('does not modify the previous list', () => {
    const before = [...INITIAL_MESSAGES]
    addExchange(INITIAL_MESSAGES, 'hola', answer)
    expect(INITIAL_MESSAGES).toEqual(before)
  })
})
