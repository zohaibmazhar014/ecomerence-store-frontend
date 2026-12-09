import { createResourceService } from "~/services/resource.service";

export const shippingClassService = createResourceService("shipping-classes");
export const shippingZoneService = createResourceService("shipping-zones");
export const shippingMethodService = createResourceService("shipping-methods");
export const shippingRuleService = createResourceService("shipping-rules");
export const taxClassService = createResourceService("tax-classes");
export const couponService = createResourceService("coupons");
export const discountRuleService = createResourceService("discount-rules");
export const unitService = createResourceService("units");
export const productLabelService = createResourceService("product-labels");
