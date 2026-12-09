<template>
    <div class="form-group">
        <label v-if="textLabel" class="form-label">
            {{ textLabel }}
            <span v-if="required" class="required">
                *
            </span>
        </label>

        <div class="input-group" :class="{ 'prepend-slot': slots.prefix, 'append-slot': slots.suffix }">
            <slot name="prefix" />

            <FlatPickr v-model="model" :config="flatpickrConfig" :placeholder="placeholder" class="form-control"
                v-bind="$attrs" />

            <slot name="suffix" />
        </div>

        <small v-if="error" class="error-text">
            {{ error }}
        </small>
    </div>
</template>

<script setup>
import { computed } from 'vue'
import FlatPickr from 'vue-flatpickr-component'
import 'flatpickr/dist/themes/material_blue.css'
import { useSlots } from 'vue'

const slots = useSlots()

const props = defineProps({
    modelValue: {
        type: [String, Array, Date],
        default: null
    },

    textLabel: {
        type: String,
        default: ''
    },

    placeholder: {
        type: String,
        default: 'Select date'
    },

    required: {
        type: Boolean,
        default: false
    },

    error: {
        type: String,
        default: ''
    },

    range: {
        type: Boolean,
        default: false
    },

    timeOnly: {
        type: Boolean,
        default: false
    },

    enableTime: {
        type: Boolean,
        default: false
    },

    minDate: {
        type: [String, Date],
        default: null
    },

    maxDate: {
        type: [String, Date],
        default: null
    },

    disabled: {
        type: Boolean,
        default: false
    },

    allowInput: {
        type: Boolean,
        default: false
    },

    altInput: {
        type: Boolean,
        default: true
    }
})

const emit = defineEmits([
    'update:modelValue'
])

const model = computed({
    get() {
        return props.modelValue
    },

    set(value) {
        emit('update:modelValue', value)
    }
})

const flatpickrConfig = computed(() => {
    const config = {
        mode: props.range ? 'range' : 'single',

        disableMobile: true,

        allowInput: props.allowInput,

        altInput: props.altInput,

        minDate: props.minDate,

        maxDate: props.maxDate,

        locale: {
            firstDayOfWeek: 1
        }
    }

    // Time Only
    if (props.timeOnly) {
        config.enableTime = true
        config.noCalendar = true
        config.dateFormat = 'H:i'
        config.time_24hr = true
        config.altInput = false

        return config
    }

    // Date + Time
    if (props.enableTime) {
        config.enableTime = true
        config.time_24hr = true
        config.dateFormat = 'Y-m-d H:i'
        config.altFormat = 'F j, Y H:i'

        return config
    }

    // Date Only
    config.dateFormat = 'Y-m-d'
    config.altFormat = 'F j, Y'

    return config
})
</script>