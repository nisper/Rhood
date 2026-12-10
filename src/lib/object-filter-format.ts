const roominessOptions = ["Студия", "1", "2", "3", "4+"] as const

export function formatRoominessValue(selectedValues: readonly string[]) {
  const selected = roominessOptions.filter((option) => selectedValues.includes(option))
  if (selected.length === 0) return "Комнат"
  if (selected.length === 1 && selected[0] === "Студия") return "Студия"

  const labels: string[] = []
  if (selected.includes("Студия")) labels.push("Студия")

  const numbers = selected.filter((option) => option !== "Студия")
  for (let index = 0; index < numbers.length;) {
    let endIndex = index
    while (
      endIndex + 1 < numbers.length &&
      (numbers[endIndex] === "3" && numbers[endIndex + 1] === "4+" ||
        numbers[endIndex + 1] !== "4+" &&
        Number(numbers[endIndex + 1]) === Number(numbers[endIndex]) + 1)
    ) {
      endIndex += 1
    }

    if (endIndex > index) {
      labels.push(`${numbers[index]}–${numbers[endIndex]}`)
    } else {
      labels.push(...numbers.slice(index, endIndex + 1))
    }
    index = endIndex + 1
  }

  return `${labels.join(", ")} комн.`
}

function formatPriceAmount(value: string, compact: boolean) {
  const amount = Number(value)
  if (compact && amount >= 1_000) {
    return new Intl.NumberFormat("ru-RU", {
      maximumFractionDigits: 2,
      notation: "compact",
    }).format(amount)
  }

  return value.replace(/\B(?=(\d{3})+(?!\d))/g, " ")
}

export function formatPriceValue(start: string, end: string) {
  if (!start && !end) return "Цена"
  if (!start) return `до ${formatPriceAmount(end, Number(end) >= 1_000_000)} ₽`
  if (!end) return `от ${formatPriceAmount(start, Number(start) >= 1_000_000)} ₽`

  const sameValue = Number(start) === Number(end)
  if (sameValue) return `${formatPriceAmount(start, Number(start) >= 1_000_000)} ₽`

  const useCompactFormat = Number(start) >= 1_000_000 || Number(end) >= 1_000_000
  return `${formatPriceAmount(start, useCompactFormat)}–${formatPriceAmount(end, useCompactFormat)} ₽`
}

