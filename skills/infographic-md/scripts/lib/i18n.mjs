// The few fixed words the engine writes itself. Everything else is the user's text.
// A language that is not listed falls back to English.

const STRINGS = {
  en: {
    source: 'Source', ownData: "The figures are the author's own data.", textVersion: 'Text version', skip: 'Skip to the text version',
    table: 'Data table', value: 'Value', share: 'Share', item: 'Item', total: 'Total', of: 'of', vs: 'vs',
    highest: 'Highest', lowest: 'Lowest', step: 'Step', place: 'Place', details: 'Details',
    bar: 'Bar chart', column: 'Column chart', line: 'Line chart', donut: 'Donut chart', isotype: 'Icon chart', comparison: 'Comparison',
    timeline: 'Timeline', locations: 'Locations', quote: 'Quote', callout: 'Note', bigNumber: 'Key figure', text: 'Text',
    axisFrom: 'The axis starts at',
  },
  pt: {
    source: 'Fonte', ownData: 'Os números são dados do próprio autor.', textVersion: 'Versão em texto', skip: 'Saltar para a versão em texto',
    table: 'Tabela de dados', value: 'Valor', share: 'Parte', item: 'Item', total: 'Total', of: 'de', vs: 'contra',
    highest: 'Mais alto', lowest: 'Mais baixo', step: 'Passo', place: 'Local', details: 'Detalhes',
    bar: 'Gráfico de barras', column: 'Gráfico de colunas', line: 'Gráfico de linhas', donut: 'Gráfico em anel', isotype: 'Gráfico de ícones', comparison: 'Comparação',
    timeline: 'Cronologia', locations: 'Locais', quote: 'Citação', callout: 'Nota', bigNumber: 'Número-chave', text: 'Texto',
    axisFrom: 'O eixo começa em',
  },
  es: {
    source: 'Fuente', ownData: 'Las cifras son datos propios del autor.', textVersion: 'Versión en texto', skip: 'Ir a la versión en texto',
    table: 'Tabla de datos', value: 'Valor', share: 'Parte', item: 'Elemento', total: 'Total', of: 'de', vs: 'frente a',
    highest: 'Más alto', lowest: 'Más bajo', step: 'Paso', place: 'Lugar', details: 'Detalles',
    bar: 'Gráfico de barras', column: 'Gráfico de columnas', line: 'Gráfico de líneas', donut: 'Gráfico de anillo', isotype: 'Gráfico de iconos', comparison: 'Comparación',
    timeline: 'Cronología', locations: 'Lugares', quote: 'Cita', callout: 'Nota', bigNumber: 'Cifra clave', text: 'Texto',
    axisFrom: 'El eje empieza en',
  },
  fr: {
    source: 'Source', ownData: "Les chiffres sont les données propres de l'auteur.", textVersion: 'Version texte', skip: 'Aller à la version texte',
    table: 'Tableau de données', value: 'Valeur', share: 'Part', item: 'Élément', total: 'Total', of: 'sur', vs: 'contre',
    highest: 'Le plus haut', lowest: 'Le plus bas', step: 'Étape', place: 'Lieu', details: 'Détails',
    bar: 'Diagramme en barres', column: 'Diagramme en colonnes', line: 'Courbe', donut: 'Diagramme en anneau', isotype: "Diagramme d'icônes", comparison: 'Comparaison',
    timeline: 'Chronologie', locations: 'Lieux', quote: 'Citation', callout: 'Note', bigNumber: 'Chiffre clé', text: 'Texte',
    axisFrom: "L'axe commence à",
  },
  de: {
    source: 'Quelle', ownData: 'Die Zahlen sind eigene Daten der Autorin oder des Autors.', textVersion: 'Textversion', skip: 'Zur Textversion springen',
    table: 'Datentabelle', value: 'Wert', share: 'Anteil', item: 'Eintrag', total: 'Gesamt', of: 'von', vs: 'gegen',
    highest: 'Höchster Wert', lowest: 'Niedrigster Wert', step: 'Schritt', place: 'Ort', details: 'Details',
    bar: 'Balkendiagramm', column: 'Säulendiagramm', line: 'Liniendiagramm', donut: 'Ringdiagramm', isotype: 'Symboldiagramm', comparison: 'Vergleich',
    timeline: 'Zeitleiste', locations: 'Orte', quote: 'Zitat', callout: 'Hinweis', bigNumber: 'Kennzahl', text: 'Text',
    axisFrom: 'Die Achse beginnt bei',
  },
};

/** The word list for a BCP 47 language tag. */
export function strings(lang) {
  const base = String(lang || 'en').toLowerCase().split('-')[0];
  return { ...STRINGS.en, ...(STRINGS[base] || {}) };
}

export const I18N_LANGS = Object.keys(STRINGS);
