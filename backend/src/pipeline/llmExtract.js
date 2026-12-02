import { mentionedClasses } from '../domain/vocabulary.js'
import { profile } from '../domain/model.js'
import { generateJSON, OutputLimitError } from '../llm/client.js'
import { ontologyPrompt } from '../llm/prompts.js'
import { Candidates } from '../utils/mergeOntologies.js'

const str = { type: 'string' }
const objects = (properties, required = Object.keys(properties)) => ({
  type: 'array',
  items: { type: 'object', properties, required }
})
const schema = {
  type: 'object',
  required: ['classes', 'objectProperties'],
  properties: {
    classes: objects({
      name: str,
      description: str,
      parent: { type: ['string', 'null'] }
    }),
    objectProperties: objects({
      name: str,
      domain: str,
      range: str,
      description: str
    })
  }
}
export async function extractOntology(chunk, generate = generateJSON) {
  let result
  try {
    result = await generate(ontologyPrompt(profile, chunk), schema, { maxTokens: 3000 })
  } catch (error) {
    if (!(error instanceof OutputLimitError)) throw error
    if (chunk.length <= 400)
      throw Error('Даже для короткого фрагмента модель вернула слишком длинный ответ. Повторите извлечение.')
    const middle = Math.floor(chunk.length / 2)
    const space = chunk.lastIndexOf(' ', middle)
    const split = space > middle - 100 ? space : middle
    const candidates = new Candidates()
    // Keep context on both sides of the cut; repeated candidates are merged.
    for (const part of [chunk.slice(0, split + 60), chunk.slice(split - 60)]) {
      candidates.add(await extractOntology(part, generate))
    }
    return candidates.result()
  }
  if (
    !Array.isArray(result?.classes) ||
    !Array.isArray(result?.objectProperties)
  )
    throw Error('Некорректная структура онтологии')
  return {
    ...result,
    classes: [...result.classes, ...mentionedClasses(profile, chunk)]
  }
}
