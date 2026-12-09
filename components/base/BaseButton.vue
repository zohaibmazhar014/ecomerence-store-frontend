<template>
    <button v-bind="{ ...$attrs }" :type="type" :disabled="disabled || loading" :aria-busy="loading"
        :class="[buttonClasses, { 'cursor-not-allowed': disabled || loading }]" :style="computedStyle"
        @click="handleClick">
        <span v-if="loading" class="btn-spinner" aria-hidden="true" />

        <span v-if="!loading && icon" class="btn-icon btn-icon-prepend" aria-hidden="true">
            <CustomIcon v-if="typeof icon === 'string'" :name="icon" />
            <component :is="icon" v-else />
        </span>

        <span v-if="showBtnText" class="btn-text">
            <slot>{{ loading ? loadingText : "" }}</slot>
        </span>

        <span v-if="!loading && iconPostpend" class="btn-icon btn-icon-postpend" aria-hidden="true">
            <CustomIcon v-if="typeof iconPostpend === 'string'" :name="iconPostpend" />
            <component :is="iconPostpend" v-else />
        </span>
    </button>
</template>

<script setup>
import { computed, useSlots } from "vue";
import { useRouter } from "vue-router";

const props = defineProps({
    type: { type: String, default: "button" },
    variant: { type: String, default: "primary" },
    size: { type: String, default: "md" },
    loading: { type: Boolean, default: false },
    loadingText: { type: String, default: "Processing..." },
    disabled: { type: Boolean, default: false },
    to: { type: [String, Object], default: "" },
    fullWidth: { type: Boolean, default: false },
    icon: { type: [String, Object, Function], default: "" },
    iconPostpend: { type: [String, Object, Function], default: "" },
    classes: { type: String, default: "" },
    color: { type: String, default: "" },
    backgroundColor: { type: String, default: "" },
    fontSize: { type: [String, Number], default: "" },
    fontWeight: { type: [String, Number], default: "" },
    borderRadius: { type: String, default: "" },
    border: { type: String, default: "" },
    textTransform: { type: String, default: "" },
});

const emit = defineEmits(["click"]);
const router = useRouter();
const slots = useSlots();

const hasSlotText = (defaultSlot) => {
    if (!defaultSlot?.length) return false;

    return defaultSlot.some((vnode) => {
        if (typeof vnode.children === "string") {
            return vnode.children.trim().length > 0;
        }

        if (Array.isArray(vnode.children)) {
            return vnode.children.some((child) =>
                typeof child === "string" ? child.trim().length > 0 : true,
            );
        }

        return true;
    });
};

const showBtnText = computed(() => {
    if (props.variant === "icon") return false;

    const defaultSlot = slots.default?.();
    if (hasSlotText(defaultSlot)) return true;

    if (props.loading && String(props.loadingText || "").trim()) return true;

    return false;
});

const handleClick = (event) => {
    if (props.disabled || props.loading) {
        event.preventDefault();
        event.stopPropagation();
        return;
    }

    if (props.to) {
        event.preventDefault();
        router.push(props.to);
    }

    emit("click", event);
};

const variantClassMap = {
    primary: "btn-primary",
    secondary: "btn-secondary",
    danger: "btn-danger",
    success: "btn-success",
    icon: "btn-icon",
    table: "btn-table",
};

const sizeClassMap = {
    sm: "btn-sm",
    md: "btn-md",
    lg: "btn-lg",
};

const buttonClasses = computed(() => [
    "btn",
    sizeClassMap[props.size] || sizeClassMap.md,
    variantClassMap[props.variant] || variantClassMap.primary,
    {
        "button-full-width": props.fullWidth,
        "button-icon-only": props.variant === "icon",
    },
    props.classes,
]);

const computedStyle = computed(() => {
    const style = {};

    if (props.color) style.color = props.color;
    if (props.backgroundColor) style.backgroundColor = props.backgroundColor;
    if (props.fontSize) {
        style.fontSize =
            typeof props.fontSize === "number"
                ? `${props.fontSize}px`
                : props.fontSize;
    }
    if (props.fontWeight) style.fontWeight = props.fontWeight;
    if (props.borderRadius) style.borderRadius = props.borderRadius;
    if (props.border) style.border = props.border;
    if (props.textTransform) style.textTransform = props.textTransform;

    return style;
});
</script>