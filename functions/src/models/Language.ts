export function detectLanguage(text: string): Language {
    const hebrewLetters = [
        'ק', 'ר', 'א', 'ט', 'ו', 'ן',
        'ם', 'פ', 'ש', 'ד', 'ג', 'כ',
        'ע', 'י', 'ח', 'ל', 'ך', 'ף',
        'ז', 'ס', 'ב', 'ה', 'נ', 'מ',
        'צ', 'ת', 'ץ',
    ];

    return hebrewLetters.some((letter) => text.includes(letter)) ? Language.HEBREW : Language.FRENCH;
}

export enum Language {
    FRENCH, HEBREW, ENGLISH,
}
