const techKeywords = [
  'TypeScript',
  'JavaScript',
  'React',
  'Angular',
  'Vue',
  'Node.js',
  'Python',
  'Java',
  'Go',
  'Rust',
  'C#',
  '.NET',
  'Ruby',
  'Swift',
  'Kotlin',
  'PostgreSQL',
  'Postgres',
  'MySQL',
  'MongoDB',
  'Redis',
  'GraphQL',
  'REST',
  'AWS',
  'Azure',
  'GCP',
  'Kubernetes',
  'Docker',
  'Terraform',
  'Snowflake',
  'Airflow',
  'iOS',
]

export function extractTechStack(description: string) {
  const searchableText = description
    .replace(/<[^>]*>/g, ' ')
    .replace(/&(?:amp|lt|gt|quot|#39);/g, ' ')
  const normalizedText = searchableText.toLocaleLowerCase()

  return techKeywords.filter((tech) => {
    const escaped = tech.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    return new RegExp(`(^|[^\\w])${escaped}(?=$|[^\\w])`, 'i').test(
      normalizedText,
    )
  })
}

export function extractSalary(description: string) {
  const text = description.replace(/<[^>]*>/g, ' ')
  const matches = [...text.matchAll(/\$\s?(\d{2,3})(?:,\d{3})?(?:\s?-\s?\$?\s?(\d{2,3})(?:,\d{3})?)?\s?(k|K)?\b/g)]
  if (!matches.length) return { min: null, max: null }

  const values = matches[0]
    .slice(1, 3)
    .filter((value): value is string => Boolean(value))
    .map((value) => {
      const amount = Number(value.replaceAll(',', ''))
      return amount < 1000 ? amount * 1000 : amount
    })

  return {
    min: values[0] ?? null,
    max: values[1] ?? values[0] ?? null,
  }
}
