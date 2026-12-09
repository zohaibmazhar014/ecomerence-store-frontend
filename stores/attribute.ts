import { createCrudStore } from "~/stores/createCrudStore";

export const useAttributeStore = createCrudStore("attributes", "attributes");
export const useAttributeValueStore = createCrudStore(
  "attributeValues",
  "attribute-values",
);
