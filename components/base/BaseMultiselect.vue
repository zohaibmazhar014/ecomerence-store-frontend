<template>
    <div class="form-group">
        <label v-if="textLabel" :for="id" class="form-label">
            {{ textLabel }}
            <span v-if="required" class="required">*</span>
        </label>

        <div class="input-group" :class="{ 'prepend-slot': slots.prefix, 'append-slot': slots.suffix }">
            <slot name="prefix" />

            <Multiselect v-model="model" :options="options" :mode="mode" :searchable="searchable"
                :placeholder="placeholder" :can-clear="canClear" :close-on-select="closeOnSelect"
                :multiple-label="multipleLabel" :disabled="disabled" :track-by="trackBy" :label="label"
                :value-prop="valueProp" :object="object" :class="[
                    { 'has-error': error }
                ]" v-bind="filteredAttrs" />

            <slot name="suffix" />
        </div>

        <small v-if="error" class="error-text">
            {{ error }}
        </small>
    </div>
</template>

<script setup>
import { computed, useAttrs } from 'vue'
import Multiselect from '@vueform/multiselect'
import { useSlots } from 'vue'

const slots = useSlots()

defineOptions({
    inheritAttrs: false,
})

const props = defineProps({
    modelValue: {
        type: [String, Number, Array, Object, Boolean, null],
        default: null
    },
    options: {
        type: Array,
        default: () => []
    },
    mode: {
        type: String,
        default: 'single'
    },
    placeholder: {
        type: String,
        default: 'Select...'
    },
    searchable: {
        type: Boolean,
        default: true
    },
    canClear: {
        type: Boolean,
        default: true
    },
    closeOnSelect: {
        type: Boolean,
        default: true
    },
    disabled: {
        type: Boolean,
        default: false
    },
    trackBy: {
        type: String,
        default: 'id'
    },
    label: {
        type: String,
        default: 'name'
    },
    valueProp: {
        type: String,
        default: 'id'
    },
    object: {
        type: Boolean,
        default: false
    },
    textLabel: {
        type: String,
        default: ''
    },
    error: {
        type: String,
        default: ''
    },
    required: {
        type: Boolean,
        default: false
    }
})

const emit = defineEmits(['update:modelValue'])
const attrs = useAttrs()

const filteredAttrs = computed(() => {
    const { class: _, ...rest } = attrs
    return rest
})

const model = computed({
    get: () => props.modelValue,
    set: value => emit('update:modelValue', value)
})

const multipleLabel = value => {
    return `${value.length} selected`
}
</script>
