import { createCrudStore } from "~/stores/createCrudStore";

export const useShippingClassStore = createCrudStore(
  "shippingClasses",
  "shipping-classes",
);
export const useShippingZoneStore = createCrudStore(
  "shippingZones",
  "shipping-zones",
);
export const useShippingMethodStore = createCrudStore(
  "shippingMethods",
  "shipping-methods",
);
export const useShippingRuleStore = createCrudStore(
  "shippingRules",
  "shipping-rules",
);
export const useTaxClassStore = createCrudStore("taxClasses", "tax-classes");
export const useCouponStore = createCrudStore("coupons", "coupons");
export const useDiscountRuleStore = createCrudStore(
  "discountRules",
  "discount-rules",
);
export const useUnitStore = createCrudStore("units", "units");
export const useCurrencyStore = createCrudStore("currencies", "currencies");
export const useProductLabelStore = createCrudStore(
  "productLabels",
  "product-labels",
);
