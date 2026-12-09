<script setup>
import { computed, onBeforeUnmount, provide, ref, watch } from 'vue';

const props = defineProps({
    trigger: {
        type: String,
        default: 'click',
        validator: (value) => ['click', 'hover'].includes(value),
    },
    placement: {
        type: String,
        default: 'bottom-end',
        validator: (value) => ['bottom-end', 'bottom-start', 'top-end', 'top-start'].includes(value),
    },
    modelValue: {
        type: Boolean,
        default: undefined,
    },
    disabled: {
        type: Boolean,
        default: false,
    },
});

const emit = defineEmits(['update:modelValue', 'open', 'close']);

const root = ref(null);
const internalOpen = ref(false);

const isControlled = computed(() => props.modelValue !== undefined);

const isOpen = computed({
    get() {
        return isControlled.value ? props.modelValue : internalOpen.value;
    },
    set(value) {
        if (isControlled.value) {
            emit('update:modelValue', value);
        } else {
            internalOpen.value = value;
        }
        emit(value ? 'open' : 'close');
    },
});

function open() {
    if (props.disabled) return;
    isOpen.value = true;
}

function close() {
    isOpen.value = false;
}

function toggle() {
    if (props.disabled) return;
    isOpen.value = !isOpen.value;
}

function onTriggerClick() {
    if (props.trigger !== 'click' || props.disabled) return;
    toggle();
}

function onMouseEnter() {
    if (props.trigger !== 'hover' || props.disabled) return;
    open();
}

function onMouseLeave() {
    if (props.trigger !== 'hover' || props.disabled) return;
    close();
}

function onDocumentClick(event) {
    if (!isOpen.value || !root.value) return;
    if (!root.value.contains(event.target)) {
        close();
    }
}

function onDocumentKeydown(event) {
    if (!isOpen.value) return;
    if (event.key === 'Escape') {
        close();
    }
}

watch(isOpen, (value) => {
    if (value) {
        document.addEventListener('click', onDocumentClick);
        document.addEventListener('keydown', onDocumentKeydown);
        return;
    }
    document.removeEventListener('click', onDocumentClick);
    document.removeEventListener('keydown', onDocumentKeydown);
});

onBeforeUnmount(() => {
    document.removeEventListener('click', onDocumentClick);
    document.removeEventListener('keydown', onDocumentKeydown);
});

provide('dropdown', {
    close,
});
</script>

<template>
    <div ref="root" class="dropdown" :class="{
        'dropdown--open': isOpen,
        'dropdown--disabled': disabled,
    }" @mouseenter="onMouseEnter" @mouseleave="onMouseLeave">
        <div class="dropdown-trigger" @click="onTriggerClick">
            <slot name="trigger" />
        </div>
        <Transition name="dropdown-fade">
            <div v-show="isOpen" class="dropdown-menu" :class="`dropdown-menu--${placement}`">
                <slot />
            </div>
        </Transition>
    </div>
</template>
