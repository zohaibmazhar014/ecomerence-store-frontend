import { createCrudStore } from "~/stores/createCrudStore";

export const useCategoryStore = createCrudStore("categories", "categories");
