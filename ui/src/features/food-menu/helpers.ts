import { MealType, type FoodMenuOutput } from "@umf/shared/events";

export interface FoodMenuFormState {
  date: string;
  mealType: FoodMenuOutput["mealType"];
  title: string;
  description: string;
}

export const mealTypeOptions: Array<{ value: FoodMenuOutput["mealType"]; label: string }> = [
  { value: MealType.BREAKFAST, label: "Breakfast" },
  { value: MealType.LUNCH, label: "Lunch" },
  { value: MealType.DINNER, label: "Dinner" },
  { value: MealType.EVENING_SNACK, label: "Evening snack" },
  { value: MealType.SNACK, label: "Snack" },
];

const mealOrder = new Map(mealTypeOptions.map((option, index) => [option.value, index]));

export const emptyFoodMenuForm: FoodMenuFormState = {
  date: "",
  mealType: MealType.LUNCH,
  title: "",
  description: "",
};

export function getErrorMessage(error: unknown, fallback: string): string {
  return error instanceof Error ? error.message : fallback;
}

export function mealTypeLabel(mealType: FoodMenuOutput["mealType"]): string {
  return mealTypeOptions.find((option) => option.value === mealType)?.label ?? mealType;
}

export function formatMenuDate(value: string): string {
  const date = /^\d{4}-\d{2}-\d{2}$/.test(value) ? new Date(`${value}T00:00:00`) : new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat(undefined, {
    weekday: "long",
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(date);
}

export function sortFoodMenus(menus: FoodMenuOutput[]): FoodMenuOutput[] {
  return [...menus].sort((first, second) => {
    const dateCompare = first.date.localeCompare(second.date);
    if (dateCompare !== 0) return dateCompare;
    return (mealOrder.get(first.mealType) ?? 99) - (mealOrder.get(second.mealType) ?? 99);
  });
}

export function groupFoodMenusByDate(menus: FoodMenuOutput[]): Array<{ date: string; menus: FoodMenuOutput[] }> {
  const groups = new Map<string, FoodMenuOutput[]>();

  for (const menu of sortFoodMenus(menus)) {
    groups.set(menu.date, [...(groups.get(menu.date) ?? []), menu]);
  }

  return [...groups.entries()].map(([date, groupedMenus]) => ({ date, menus: groupedMenus }));
}

export function menuToForm(menu: FoodMenuOutput): FoodMenuFormState {
  return {
    date: menu.date,
    mealType: menu.mealType,
    title: menu.title,
    description: menu.description ?? "",
  };
}

export function normalizeFoodMenuForm(form: FoodMenuFormState) {
  const date = form.date.trim();
  const title = form.title.trim();

  if (!date || !title) return null;

  return {
    date,
    mealType: form.mealType,
    title,
    description: form.description.trim() || null,
  };
}
