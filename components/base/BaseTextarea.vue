<template>
    <div class="form-group">
        <label v-if="label" :for="id" class="form-label">
            {{ label }}
            <span v-if="required" class="required">
                *
            </span>
        </label>

        <div class="input-group" :class="{ 'prepend-slot': slots.prefix, 'append-slot': slots.suffix }">
            <slot name="prefix" />

            <textarea :id="id" :value="modelValue" :rows="rows" :placeholder="placeholder" :disabled="disabled"
                :readonly="readonly" :maxlength="maxlength" :class="[
                    'form-control form-textarea',
                    { 'has-error': error }
                ]" v-bind="$attrs" @input="onInput" />

            <slot name="suffix" />
        </div>

        <div v-if="maxlength || error" class="mt-1 flex items-center justify-between">
            <small v-if="error" class="error-text">
                {{ error }}
            </small>

            <small v-if="maxlength" class="ml-auto text-gray-500">
                {{ modelValue?.length || 0 }} / {{ maxlength }}
            </small>
        </div>
    </div>
</template>

<script setup>
import { useSlots } from 'vue'
defineOptions({
    inheritAttrs: false
})

const slots = useSlots()
const props = defineProps({
    modelValue: {
        type: String,
        default: ''
    },

    id: String,

    label: {
        type: String,
        default: ''
    },

    placeholder: {
        type: String,
        default: ''
    },

    rows: {
        type: Number,
        default: 4
    },

    maxlength: {
        type: Number,
        default: null
    },

    disabled: {
        type: Boolean,
        default: false
    },

    readonly: {
        type: Boolean,
        default: false
    },

    required: {
        type: Boolean,
        default: false
    },

    error: {
        type: String,
        default: ''
    }
})

const emit = defineEmits(['update:modelValue'])

const onInput = (event) => {
    emit('update:modelValue', event.target.value)
}
</script>