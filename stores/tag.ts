import { createCrudStore } from "~/stores/createCrudStore";

export const useTagStore = createCrudStore("tags", "tags");
