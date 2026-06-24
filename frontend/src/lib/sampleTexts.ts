/** Textos de ejemplo para demostrar el detector en clase. */

export interface Sample {
  id: string
  label: string
  hint: 'ai' | 'human'
  text: string
}

export const SAMPLE_TEXTS: Sample[] = [
  {
    id: 'ai-1',
    label: 'Ejemplo tipo IA',
    hint: 'ai',
    text: `La inteligencia artificial es una tecnología que está transformando el mundo actual. Además, es importante destacar que sus aplicaciones son muy diversas y abarcan numerosos sectores. Por lo tanto, las empresas deben adaptarse a estos cambios. Asimismo, la inteligencia artificial desempeña un papel fundamental en la automatización de procesos. En conclusión, es esencial comprender su impacto en la sociedad para aprovechar todas sus ventajas de manera eficiente y responsable.`,
  },
  {
    id: 'human-1',
    label: 'Ejemplo tipo Humano',
    hint: 'human',
    text: `Pues la verdad ayer me pasó algo rarísimo... iba caminando tranqui y de repente, ¡zas!, me encuentro un billete de 20 en el suelo, jaja. O sea, qué suerte, ¿no? El caso es que lo usé para invitar a mi amiga Sofi a un café y nos pusimos a hablar durante horas, tipo de todo: del trabajo, de la vida, de no sé qué. Acabamos muertas de risa. A veces las mejores tardes son las que no planeas para nada.`,
  },
  {
    id: 'human-2',
    label: 'Humano (formal)',
    hint: 'human',
    text: `Cuando volví al pueblo después de doce años, casi nada seguía donde lo recordaba. La panadería de don Ramón había cerrado, y en su lugar habían puesto una tienda de móviles. Me senté en el banco de siempre, ese que cruje, y observé cómo los críos jugaban al fútbol con una pelota medio desinflada. Curioso: el aire olía exactamente igual.`,
  },
  {
    id: 'ai-2',
    label: 'IA (técnico)',
    hint: 'ai',
    text: `El aprendizaje automático es una rama de la inteligencia artificial. En primer lugar, permite a los sistemas aprender de los datos. En segundo lugar, mejora su rendimiento con la experiencia. Por otro lado, existen diversos algoritmos disponibles. De igual manera, cada uno presenta ventajas y desventajas. En definitiva, la elección del algoritmo adecuado es fundamental para obtener resultados óptimos y precisos en cualquier proyecto.`,
  },
]

export const DEFAULT_TEXT = SAMPLE_TEXTS[0].text
