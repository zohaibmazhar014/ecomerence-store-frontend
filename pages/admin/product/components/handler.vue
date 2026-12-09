<template>
  <div class="product-wizard">
    <div class="wizard-topbar card">
      <div class="wizard-topbar-left">
        <h1>{{ pageTitle }}</h1>
        <p v-if="savedAtLabel" class="autosave-text">
          {{ savedAtLabel }}
          <span v-if="wizard.isSaving"> · Saving...</span>
        </p>
      </div>
      <div class="wizard-topbar-right">
        <span class="progress-badge">{{ wizard.progress }}% complete</span>
        <BaseButton
          variant="secondary"
          size="sm"
          :loading="wizard.isSaving"
          @click="wizard.saveDraft()"
        >
          Save Draft
        </BaseButton>
      </div>
    </div>

    <div v-if="wizard.initialLoading" class="card card-body">
      Loading product wizard...
    </div>

    <div v-else class="wizard-layout">
      <aside class="wizard-nav card">
        <button
          v-for="(step, index) in wizard.steps"
          :key="step.key"
          type="button"
          class="wizard-nav-item"
          :class="{
            active: wizard.currentStepIndex === index,
            completed: index < wizard.currentStepIndex,
          }"
          @click="goToStep(index)"
        >
          <span class="wizard-nav-index">{{ index + 1 }}</span>
          <span class="wizard-nav-text">
            <strong>{{ step.title }}</strong>
            <small>{{ step.description }}</small>
          </span>
        </button>
      </aside>

      <section class="wizard-content card">
        <div class="wizard-progress">
          <div
            class="wizard-progress-bar"
            :style="{ width: `${wizard.progress}%` }"
          />
        </div>

        <ClientOnly>
          <Transition name="fade" mode="out-in">
            <component
              :is="stepComponents[wizard.currentStep.key]"
              :key="wizard.currentStep.key"
            />
          </Transition>
          <template #fallback>
            <div class="card-body">Preparing editor...</div>
          </template>
        </ClientOnly>

        <div class="wizard-actions">
          <BaseButton
            variant="secondary"
            :disabled="wizard.isFirstStep"
            @click="wizard.prevStep()"
          >
            Previous
          </BaseButton>

          <div class="wizard-actions-right">
            <BaseButton v-if="!wizard.isLastStep" @click="wizard.nextStep()">
              Next
            </BaseButton>

            <template v-else>
              <BaseButton
                variant="secondary"
                :loading="wizard.isSaving"
                @click="wizard.saveDraft()"
              >
                Save Draft
              </BaseButton>
              <BaseButton
                :loading="wizard.isPublishing"
                @click="wizard.publishProduct()"
              >
                Publish Product
              </BaseButton>
            </template>
          </div>
        </div>
      </section>
    </div>
  </div>
</template>

<script setup>
import StepBasicInfo from "./steps/StepBasicInfo.vue";
import StepCategory from "./steps/StepCategory.vue";
import StepImages from "./steps/StepImages.vue";
import StepAttributes from "./steps/StepAttributes.vue";
import StepInventory from "./steps/StepInventory.vue";
import StepPricing from "./steps/StepPricing.vue";
import StepShipping from "./steps/StepShipping.vue";
import StepSeo from "./steps/StepSeo.vue";
import StepPublish from "./steps/StepPublish.vue";
import {
  PRODUCT_WIZARD_KEY,
  useProductWizard,
} from "~/composables/useProductWizard";

const props = defineProps({
  mode: {
    type: String,
    default: "create",
  },
  productId: {
    type: [String, Number],
    default: null,
  },
});

const productStore = useProductStore();
const wizard = useProductWizard({
  mode: props.mode,
  productId: props.productId,
});
provide(PRODUCT_WIZARD_KEY, wizard);

const pageTitle = computed(() =>
  props.mode === "edit" ? "Edit Product" : "Create Product",
);

const savedAtLabel = computed(() => {
  const value = wizard.lastSavedAt;
  if (!value || typeof value !== "string") return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return `Last saved ${date.toLocaleTimeString()}`;
});

const stepComponents = {
  basic: StepBasicInfo,
  category: StepCategory,
  images: StepImages,
  attributes: StepAttributes,
  inventory: StepInventory,
  pricing: StepPricing,
  shipping: StepShipping,
  seo: StepSeo,
  publish: StepPublish,
};

const goToStep = (index) => {
  if (index <= wizard.currentStepIndex) {
    wizard.goToStep(index);
    return;
  }
  const step = wizard.currentStep;
  if (step && wizard.validateStep(step.key)) {
    wizard.goToStep(index);
  } else {
    wizard.toast("error", "Complete current step first.");
  }
};

onMounted(async () => {
  try {
    await productStore.fetchLookups();
  } catch {
    // Lookups can fail without blocking the wizard UI.
  }

  if (props.mode === "edit" && props.productId) {
    await wizard.loadProduct(props.productId);
  }
});
</script>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
