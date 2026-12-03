export function getListingIndicator(id: string): { icon: "flame" | "—"; traits: string[] } {
  const hash = [...id].reduce((value, character) => (value * 31 + character.charCodeAt(0)) >>> 0, 0);
  if (hash % 2 !== 0) return { icon: "—", traits: [] };

  const traitSets = [
    ["Цена ниже похожих объявлений", "Новое объявление"],
    ["Цена ниже похожих объявлений", "Есть подходящие покупатели"],
    ["Высокая ликвидность", "Новое объявление"],
    ["Высокая ликвидность", "Есть подходящие покупатели"],
  ];

  return { icon: "flame", traits: traitSets[(hash >>> 1) % traitSets.length] };
}

