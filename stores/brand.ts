import { createCrudStore } from "~/stores/createCrudStore";

export const useBrandStore = createCrudStore("brands", "brands");
