export type FieldType =
  | "text"
  | "textarea"
  | "number"
  | "select"
  | "checkbox"
  | "color"
  | "file"
  | "date"
  | "datetime";

export interface CrudField {
  key: string;
  label: string;
  type: FieldType;
  required?: boolean;
  placeholder?: string;
  options?: { label: string; value: string | number | boolean }[];
  col?: 1 | 2;
  showIf?: (form: Record<string, any>) => boolean;
  accept?: string;
}

export interface CrudColumn {
  key: string;
  label: string;
  format?: (row: Record<string, any>) => string;
}

export interface CrudModuleConfig {
  title: string;
  singular: string;
  endpoint: string;
  store: string;
  listParams?: Record<string, unknown>;
  columns: CrudColumn[];
  fields: CrudField[];
  defaults: Record<string, any>;
  slugFrom?: string;
}

export const statusOptions = [
  { label: "Active", value: "active" },
  { label: "Inactive", value: "inactive" },
];

export const categoryModule: CrudModuleConfig = {
  title: "Categories",
  singular: "Category",
  endpoint: "categories",
  store: "categories",
  listParams: { flat: 1 },
  columns: [
    { key: "name", label: "Name" },
    { key: "slug", label: "Slug" },
    {
      key: "parent",
      label: "Parent",
      format: (row) => row.parent?.name || "—",
    },
    { key: "sort_order", label: "Sort" },
    { key: "status", label: "Status" },
  ],
  fields: [
    { key: "name", label: "Category Name", type: "text", required: true },
    { key: "slug", label: "Slug", type: "text", placeholder: "auto-generated" },
    { key: "parent_id", label: "Parent Category", type: "select", options: [] },
    { key: "description", label: "Description", type: "textarea", col: 2 },
    { key: "image", label: "Image", type: "file", accept: "image/*" },
    { key: "icon", label: "Icon", type: "file", accept: "image/*" },
    { key: "sort_order", label: "Sort Order", type: "number" },
    { key: "status", label: "Status", type: "select", options: statusOptions, required: true },
    { key: "meta_title", label: "Meta Title", type: "text" },
    { key: "meta_description", label: "Meta Description", type: "textarea" },
  ],
  defaults: {
    name: "",
    slug: "",
    parent_id: null,
    description: "",
    image: null,
    icon: null,
    sort_order: 0,
    status: "active",
    meta_title: "",
    meta_description: "",
  },
  slugFrom: "name",
};

export const brandModule: CrudModuleConfig = {
  title: "Brands",
  singular: "Brand",
  endpoint: "brands",
  store: "brands",
  listParams: { paginated: 1 },
  columns: [
    { key: "name", label: "Name" },
    { key: "slug", label: "Slug" },
    { key: "website", label: "Website" },
    { key: "sort_order", label: "Sort" },
    { key: "status", label: "Status" },
  ],
  fields: [
    { key: "name", label: "Brand Name", type: "text", required: true },
    { key: "slug", label: "Slug", type: "text" },
    { key: "logo", label: "Logo", type: "file", accept: "image/*" },
    { key: "banner", label: "Banner", type: "file", accept: "image/*" },
    { key: "description", label: "Description", type: "textarea", col: 2 },
    { key: "website", label: "Website", type: "text", placeholder: "https://" },
    { key: "sort_order", label: "Sort Order", type: "number" },
    { key: "status", label: "Status", type: "select", options: statusOptions, required: true },
    { key: "meta_title", label: "Meta Title", type: "text" },
    { key: "meta_description", label: "Meta Description", type: "textarea" },
  ],
  defaults: {
    name: "",
    slug: "",
    logo: null,
    banner: null,
    description: "",
    website: "",
    sort_order: 0,
    status: "active",
    meta_title: "",
    meta_description: "",
  },
  slugFrom: "name",
};

export const tagModule: CrudModuleConfig = {
  title: "Tags",
  singular: "Tag",
  endpoint: "tags",
  store: "tags",
  listParams: { paginated: 1 },
  columns: [
    { key: "name", label: "Name" },
    { key: "slug", label: "Slug" },
    { key: "status", label: "Status" },
  ],
  fields: [
    { key: "name", label: "Tag Name", type: "text", required: true },
    { key: "slug", label: "Slug", type: "text" },
    { key: "description", label: "Description", type: "textarea", col: 2 },
    { key: "status", label: "Status", type: "select", options: statusOptions, required: true },
  ],
  defaults: { name: "", slug: "", description: "", status: "active" },
  slugFrom: "name",
};

export const attributeModule: CrudModuleConfig = {
  title: "Attributes",
  singular: "Attribute",
  endpoint: "attributes",
  store: "attributes",
  columns: [
    { key: "name", label: "Name" },
    { key: "input_type", label: "Input Type" },
    {
      key: "used_for_variants",
      label: "Variants",
      format: (row) => (row.used_for_variants ? "Yes" : "No"),
    },
    {
      key: "filterable",
      label: "Filterable",
      format: (row) => (row.filterable ? "Yes" : "No"),
    },
    { key: "status", label: "Status" },
  ],
  fields: [
    { key: "name", label: "Attribute Name", type: "text", required: true },
    { key: "slug", label: "Slug", type: "text" },
    {
      key: "input_type",
      label: "Input Type",
      type: "select",
      required: true,
      options: [
        { label: "Select", value: "select" },
        { label: "Color", value: "color" },
        { label: "Image", value: "image" },
        { label: "Text", value: "text" },
        { label: "Number", value: "number" },
      ],
    },
    { key: "used_for_variants", label: "Used For Variants", type: "checkbox" },
    { key: "filterable", label: "Filterable", type: "checkbox" },
    { key: "required", label: "Required", type: "checkbox" },
    { key: "sort_order", label: "Sort Order", type: "number" },
    { key: "status", label: "Status", type: "select", options: statusOptions, required: true },
  ],
  defaults: {
    name: "",
    slug: "",
    input_type: "select",
    used_for_variants: true,
    filterable: true,
    required: false,
    sort_order: 0,
    status: "active",
  },
  slugFrom: "name",
};

export const attributeValueModule: CrudModuleConfig = {
  title: "Attribute Values",
  singular: "Attribute Value",
  endpoint: "attribute-values",
  store: "attributeValues",
  listParams: { all: 1 },
  columns: [
    {
      key: "attribute",
      label: "Attribute",
      format: (row) => row.attribute?.name || String(row.attribute_id),
    },
    { key: "name", label: "Value" },
    { key: "color_code", label: "Color" },
    { key: "sort_order", label: "Sort" },
    { key: "status", label: "Status" },
  ],
  fields: [
    { key: "attribute_id", label: "Attribute", type: "select", required: true, options: [] },
    { key: "name", label: "Value Name", type: "text", required: true },
    { key: "slug", label: "Slug", type: "text" },
    { key: "color_code", label: "Color Code", type: "color" },
    { key: "image", label: "Image", type: "file", accept: "image/*" },
    { key: "sort_order", label: "Sort Order", type: "number" },
    { key: "status", label: "Status", type: "select", options: statusOptions, required: true },
  ],
  defaults: {
    attribute_id: null,
    name: "",
    slug: "",
    color_code: "",
    image: null,
    sort_order: 0,
    status: "active",
  },
  slugFrom: "name",
};

export const warehouseModule: CrudModuleConfig = {
  title: "Warehouses",
  singular: "Warehouse",
  endpoint: "warehouses",
  store: "warehouses",
  columns: [
    { key: "name", label: "Name" },
    { key: "code", label: "Code" },
    { key: "city", label: "City" },
    { key: "phone", label: "Phone" },
    { key: "status", label: "Status" },
  ],
  fields: [
    { key: "name", label: "Warehouse Name", type: "text", required: true },
    { key: "code", label: "Warehouse Code", type: "text", required: true },
    { key: "contact_person", label: "Contact Person", type: "text" },
    { key: "phone", label: "Phone", type: "text" },
    { key: "email", label: "Email", type: "text" },
    { key: "country", label: "Country", type: "text" },
    { key: "state", label: "State", type: "text" },
    { key: "city", label: "City", type: "text" },
    { key: "address", label: "Address", type: "textarea", col: 2 },
    { key: "zip_code", label: "Zip Code", type: "text" },
    { key: "status", label: "Status", type: "select", options: statusOptions, required: true },
  ],
  defaults: {
    name: "",
    code: "",
    contact_person: "",
    phone: "",
    email: "",
    country: "",
    state: "",
    city: "",
    address: "",
    zip_code: "",
    status: "active",
  },
};

export const shippingClassModule: CrudModuleConfig = {
  title: "Shipping Classes",
  singular: "Shipping Class",
  endpoint: "shipping-classes",
  store: "shippingClasses",
  columns: [
    { key: "name", label: "Class Name" },
    { key: "description", label: "Description" },
    { key: "status", label: "Status" },
  ],
  fields: [
    { key: "name", label: "Class Name", type: "text", required: true },
    { key: "description", label: "Description", type: "textarea", col: 2 },
    { key: "status", label: "Status", type: "select", options: statusOptions, required: true },
  ],
  defaults: { name: "", description: "", status: "active" },
};

export const shippingZoneModule: CrudModuleConfig = {
  title: "Shipping Zones",
  singular: "Shipping Zone",
  endpoint: "shipping-zones",
  store: "shippingZones",
  columns: [
    { key: "name", label: "Zone Name" },
    { key: "country", label: "Country" },
    { key: "state", label: "State" },
    { key: "city", label: "City" },
    { key: "status", label: "Status" },
  ],
  fields: [
    { key: "name", label: "Zone Name", type: "text", required: true },
    { key: "description", label: "Description", type: "textarea", col: 2 },
    { key: "country", label: "Country", type: "text", required: true },
    { key: "state", label: "State / Province", type: "text" },
    { key: "city", label: "City", type: "text" },
    { key: "postal_code", label: "Postal Code", type: "text" },
    { key: "status", label: "Status", type: "select", options: statusOptions, required: true },
  ],
  defaults: {
    name: "",
    description: "",
    country: "",
    state: "",
    city: "",
    postal_code: "",
    status: "active",
  },
};

export const shippingMethodModule: CrudModuleConfig = {
  title: "Shipping Methods",
  singular: "Shipping Method",
  endpoint: "shipping-methods",
  store: "shippingMethods",
  columns: [
    { key: "name", label: "Method Name" },
    {
      key: "zone",
      label: "Zone",
      format: (row) => row.zone?.name || "—",
    },
    { key: "pricing_type", label: "Pricing" },
    {
      key: "cost",
      label: "Cost",
      format: (row) => {
        if (row.pricing_type === "free_shipping") return "Free";
        if (row.pricing_type === "flat_rate") return String(row.flat_rate ?? "—");
        if (row.pricing_type === "weight_based") {
          return `Base ${row.base_price ?? 0} + ${row.price_per_kg ?? 0}/kg`;
        }
        return String(row.base_price ?? "—");
      },
    },
    { key: "estimated_delivery_time", label: "ETA" },
    { key: "status", label: "Status" },
  ],
  fields: [
    { key: "name", label: "Method Name", type: "text", required: true },
    {
      key: "shipping_zone_id",
      label: "Shipping Zone",
      type: "select",
      required: true,
      options: [],
    },
    { key: "description", label: "Description", type: "textarea", col: 2 },
    {
      key: "pricing_type",
      label: "Pricing Type",
      type: "select",
      required: true,
      options: [
        { label: "Flat Rate", value: "flat_rate" },
        { label: "Free Shipping", value: "free_shipping" },
        { label: "Weight Based", value: "weight_based" },
        { label: "Order Amount Based", value: "order_amount_based" },
      ],
    },
    {
      key: "flat_rate",
      label: "Flat Rate",
      type: "number",
      showIf: (form) => form.pricing_type === "flat_rate",
    },
    {
      key: "base_price",
      label: "Base Price",
      type: "number",
      showIf: (form) =>
        form.pricing_type === "weight_based" ||
        form.pricing_type === "order_amount_based",
    },
    {
      key: "price_per_kg",
      label: "Price Per KG",
      type: "number",
      showIf: (form) => form.pricing_type === "weight_based",
    },
    {
      key: "min_order_amount",
      label: "Minimum Order Amount",
      type: "number",
      showIf: (form) => form.pricing_type === "order_amount_based",
    },
    {
      key: "max_order_amount",
      label: "Maximum Order Amount",
      type: "number",
      showIf: (form) => form.pricing_type === "order_amount_based",
    },
    {
      key: "estimated_delivery_time",
      label: "Estimated Delivery Time",
      type: "text",
      placeholder: "2-3 Business Days",
    },
    { key: "status", label: "Status", type: "select", options: statusOptions, required: true },
  ],
  defaults: {
    name: "",
    shipping_zone_id: null,
    description: "",
    pricing_type: "flat_rate",
    flat_rate: null,
    base_price: null,
    price_per_kg: null,
    min_order_amount: null,
    max_order_amount: null,
    estimated_delivery_time: "",
    status: "active",
  },
};

export const shippingRuleModule: CrudModuleConfig = {
  title: "Shipping Rules",
  singular: "Shipping Rule",
  endpoint: "shipping-rules",
  store: "shippingRules",
  columns: [
    { key: "name", label: "Rule Name" },
    { key: "rule_type", label: "Type" },
    { key: "apply_on", label: "Apply On" },
    { key: "priority", label: "Priority" },
    { key: "status", label: "Status" },
  ],
  fields: [
    { key: "name", label: "Rule Name", type: "text", required: true },
    { key: "description", label: "Description", type: "textarea", col: 2 },
    { key: "priority", label: "Priority", type: "number" },
    {
      key: "rule_type",
      label: "Rule Type",
      type: "select",
      required: true,
      options: [
        { label: "Free Shipping", value: "free_shipping" },
        { label: "Flat Discount", value: "flat_discount" },
        { label: "Percentage Discount", value: "percentage_discount" },
        { label: "Restrict Shipping Method", value: "restrict_method" },
      ],
    },
    {
      key: "apply_on",
      label: "Apply On",
      type: "select",
      required: true,
      options: [
        { label: "Entire Store", value: "entire_store" },
        { label: "Selected Products", value: "products" },
        { label: "Selected Categories", value: "categories" },
        { label: "Selected Brands", value: "brands" },
        { label: "Shipping Class", value: "shipping_class" },
        { label: "Shipping Zone", value: "shipping_zone" },
        { label: "Customer Group", value: "customer_group" },
        { label: "Coupon", value: "coupon" },
      ],
    },
    {
      key: "discount_value",
      label: "Discount Value",
      type: "number",
      showIf: (form) =>
        form.rule_type === "flat_discount" ||
        form.rule_type === "percentage_discount",
    },
    {
      key: "shipping_zone_id",
      label: "Shipping Zone",
      type: "select",
      options: [],
      showIf: (form) => form.apply_on === "shipping_zone",
    },
    {
      key: "shipping_class_id",
      label: "Shipping Class",
      type: "select",
      options: [],
      showIf: (form) => form.apply_on === "shipping_class",
    },
    {
      key: "shipping_method_id",
      label: "Shipping Method",
      type: "select",
      options: [],
      showIf: (form) => form.rule_type === "restrict_method",
    },
    {
      key: "coupon_code",
      label: "Coupon Code",
      type: "text",
      showIf: (form) => form.apply_on === "coupon",
    },
    { key: "min_order_amount", label: "Minimum Order Amount", type: "number" },
    { key: "max_order_amount", label: "Maximum Order Amount", type: "number" },
    { key: "min_weight", label: "Minimum Weight", type: "number" },
    { key: "max_weight", label: "Maximum Weight", type: "number" },
    { key: "start_date", label: "Start Date", type: "datetime" },
    { key: "end_date", label: "End Date", type: "datetime" },
    { key: "status", label: "Status", type: "select", options: statusOptions, required: true },
  ],
  defaults: {
    name: "",
    description: "",
    priority: 0,
    rule_type: "free_shipping",
    apply_on: "entire_store",
    discount_value: null,
    shipping_zone_id: null,
    shipping_class_id: null,
    shipping_method_id: null,
    coupon_code: "",
    min_order_amount: null,
    max_order_amount: null,
    min_weight: null,
    max_weight: null,
    start_date: null,
    end_date: null,
    status: "active",
  },
};

export const taxClassModule: CrudModuleConfig = {
  title: "Tax Classes",
  singular: "Tax Class",
  endpoint: "tax-classes",
  store: "taxClasses",
  columns: [
    { key: "name", label: "Tax Name" },
    { key: "rate", label: "Rate (%)" },
    { key: "country", label: "Country" },
    { key: "priority", label: "Priority" },
    { key: "status", label: "Status" },
  ],
  fields: [
    { key: "name", label: "Tax Name", type: "text", required: true },
    { key: "rate", label: "Tax Rate (%)", type: "number", required: true },
    { key: "country", label: "Country", type: "text", required: true },
    { key: "state", label: "State", type: "text" },
    { key: "city", label: "City", type: "text" },
    { key: "priority", label: "Priority", type: "number" },
    { key: "status", label: "Status", type: "select", options: statusOptions, required: true },
  ],
  defaults: {
    name: "",
    rate: 0,
    country: "",
    state: "",
    city: "",
    priority: 0,
    status: "active",
  },
};

export const couponModule: CrudModuleConfig = {
  title: "Coupons",
  singular: "Coupon",
  endpoint: "coupons",
  store: "coupons",
  columns: [
    { key: "code", label: "Code" },
    { key: "type", label: "Type" },
    { key: "discount_value", label: "Value" },
    { key: "restriction_type", label: "Restriction" },
    { key: "status", label: "Status" },
  ],
  fields: [
    { key: "code", label: "Coupon Code", type: "text", required: true },
    {
      key: "type",
      label: "Coupon Type",
      type: "select",
      required: true,
      options: [
        { label: "Percentage", value: "percentage" },
        { label: "Fixed", value: "fixed" },
      ],
    },
    { key: "discount_value", label: "Discount Value", type: "number", required: true },
    { key: "max_discount", label: "Maximum Discount", type: "number" },
    { key: "min_order_amount", label: "Minimum Order Amount", type: "number" },
    { key: "usage_limit", label: "Usage Limit", type: "number" },
    { key: "per_user_limit", label: "Per User Limit", type: "number" },
    { key: "start_date", label: "Start Date", type: "datetime" },
    { key: "end_date", label: "End Date", type: "datetime" },
    {
      key: "restriction_type",
      label: "Restriction",
      type: "select",
      options: [
        { label: "Entire Store", value: "entire_store" },
        { label: "Selected Products", value: "products" },
        { label: "Selected Categories", value: "categories" },
        { label: "Selected Brands", value: "brands" },
        { label: "Selected Customers", value: "customers" },
      ],
    },
    { key: "status", label: "Status", type: "select", options: statusOptions, required: true },
  ],
  defaults: {
    code: "",
    type: "percentage",
    discount_value: 0,
    max_discount: null,
    min_order_amount: null,
    usage_limit: null,
    per_user_limit: null,
    start_date: null,
    end_date: null,
    restriction_type: "entire_store",
    status: "active",
  },
};

export const discountRuleModule: CrudModuleConfig = {
  title: "Discount Rules",
  singular: "Discount Rule",
  endpoint: "discount-rules",
  store: "discountRules",
  columns: [
    { key: "name", label: "Rule Name" },
    { key: "discount_type", label: "Type" },
    { key: "discount_value", label: "Value" },
    { key: "priority", label: "Priority" },
    { key: "status", label: "Status" },
  ],
  fields: [
    { key: "name", label: "Rule Name", type: "text", required: true },
    {
      key: "discount_type",
      label: "Discount Type",
      type: "select",
      required: true,
      options: [
        { label: "Percentage", value: "percentage" },
        { label: "Fixed", value: "fixed" },
        { label: "Buy X Get Y", value: "buy_x_get_y" },
      ],
    },
    { key: "discount_value", label: "Discount Value", type: "number", required: true },
    { key: "buy_qty", label: "Buy Qty", type: "number" },
    { key: "get_qty", label: "Get Qty", type: "number" },
    { key: "priority", label: "Priority", type: "number" },
    { key: "start_date", label: "Start Date", type: "datetime" },
    { key: "end_date", label: "End Date", type: "datetime" },
    { key: "status", label: "Status", type: "select", options: statusOptions, required: true },
  ],
  defaults: {
    name: "",
    discount_type: "percentage",
    discount_value: 0,
    buy_qty: null,
    get_qty: null,
    priority: 0,
    start_date: null,
    end_date: null,
    status: "active",
  },
};

export const unitModule: CrudModuleConfig = {
  title: "Units",
  singular: "Unit",
  endpoint: "units",
  store: "units",
  columns: [
    { key: "name", label: "Unit Name" },
    { key: "symbol", label: "Symbol" },
    { key: "status", label: "Status" },
  ],
  fields: [
    { key: "name", label: "Unit Name", type: "text", required: true },
    { key: "symbol", label: "Symbol", type: "text", required: true },
    { key: "status", label: "Status", type: "select", options: statusOptions, required: true },
  ],
  defaults: { name: "", symbol: "", status: "active" },
};

export const currencyModule: CrudModuleConfig = {
  title: "Currencies",
  singular: "Currency",
  endpoint: "currencies",
  store: "currencies",
  columns: [
    { key: "name", label: "Currency Name" },
    { key: "code", label: "Code" },
    { key: "symbol", label: "Symbol" },
    { key: "exchange_rate", label: "Exchange Rate" },
    {
      key: "is_default",
      label: "Default",
      format: (row) => (row.is_default ? "Yes" : "—"),
    },
    { key: "status", label: "Status" },
  ],
  fields: [
    { key: "name", label: "Currency Name", type: "text", required: true },
    { key: "code", label: "Currency Code", type: "text", required: true, placeholder: "PKR" },
    { key: "symbol", label: "Currency Symbol", type: "text", required: true, placeholder: "Rs" },
    { key: "exchange_rate", label: "Exchange Rate", type: "number", required: true },
    {
      key: "symbol_position",
      label: "Symbol Position",
      type: "select",
      required: true,
      options: [
        { label: "Before amount", value: "before" },
        { label: "After amount", value: "after" },
      ],
    },
    { key: "decimal_places", label: "Decimal Places", type: "number", required: true },
    { key: "thousands_separator", label: "Thousands Separator", type: "text", required: true },
    { key: "decimal_separator", label: "Decimal Separator", type: "text", required: true },
    { key: "is_default", label: "Default Currency", type: "checkbox" },
    { key: "status", label: "Active Status", type: "select", options: statusOptions, required: true },
  ],
  defaults: {
    name: "",
    code: "",
    symbol: "",
    exchange_rate: 1,
    symbol_position: "before",
    decimal_places: 2,
    thousands_separator: ",",
    decimal_separator: ".",
    is_default: false,
    status: "active",
  },
};

export const productLabelModule: CrudModuleConfig = {
  title: "Product Labels",
  singular: "Product Label",
  endpoint: "product-labels",
  store: "productLabels",
  columns: [
    { key: "name", label: "Label" },
    { key: "background_color", label: "Background" },
    { key: "text_color", label: "Text Color" },
    { key: "status", label: "Status" },
  ],
  fields: [
    { key: "name", label: "Label Name", type: "text", required: true },
    { key: "background_color", label: "Background Color", type: "color", required: true },
    { key: "text_color", label: "Text Color", type: "color", required: true },
    { key: "icon", label: "Icon", type: "file", accept: "image/*" },
    { key: "status", label: "Status", type: "select", options: statusOptions, required: true },
  ],
  defaults: {
    name: "",
    background_color: "#2563eb",
    text_color: "#ffffff",
    icon: null,
    status: "active",
  },
};
