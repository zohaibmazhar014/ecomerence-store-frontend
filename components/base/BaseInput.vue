<template>
    <div class="form-group">
        <label v-if="label" :for="id" class="form-label">
            {{ label }}
            <span v-if="required" class="required">*</span>
        </label>

        <div class="input-group" :class="{ 'prepend-slot': slots.prefix, 'append-slot': slots.suffix }">
            <slot name="prefix" />

            <input :id="id" :value="modelValue" :type="inputType" :placeholder="placeholder" :disabled="disabled"
                :readonly="readonly" :class="[
                    'form-control',
                    { 'has-error': error }
                ]" v-bind="$attrs" @input="$emit('update:modelValue', $event.target.value)" />

            <div class="input-group-append" v-if="type === 'password'">
                <div class="input-group-text">
                    <button type="button" class="password-toggle" @click="togglePassword">
                        <eye v-if="!showPassword" aria-hidden="true" />
                        <eye-closed v-else aria-hidden="true" />
                    </button>
                </div>
            </div>

            <slot name="suffix" />
        </div>

        <small v-if="error" class="error-text">
            {{ error }}
        </small>
    </div>
</template>

<script setup>
import { Eye, EyeClosed } from 'lucide-vue-next'
import { computed, ref } from 'vue'
import { useSlots } from 'vue'

defineOptions({
    inheritAttrs: false
})

const slots = useSlots()

const props = defineProps({
    modelValue: {
        type: [String, Number],
        default: ''
    },
    id: String,
    label: String,
    placeholder: String,
    type: {
        type: String,
        default: 'text'
    },
    disabled: Boolean,
    readonly: Boolean,
    required: Boolean,
    error: String
})

defineEmits(['update:modelValue'])

const showPassword = ref(false)

const inputType = computed(() => {
    if (props.type !== 'password') {
        return props.type
    }

    return showPassword.value ? 'text' : 'password'
})

const togglePassword = () => {
    showPassword.value = !showPassword.value
}
</script>