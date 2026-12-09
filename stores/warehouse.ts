import { createCrudStore } from "~/stores/createCrudStore";

export const useWarehouseStore = createCrudStore("warehouses", "warehouses");
