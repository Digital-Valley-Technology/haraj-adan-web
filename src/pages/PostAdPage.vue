<template>
  <app-layout>
    <div
      class="custom-container page-wrapper mx-auto min-h-[500px] mb-4 flex flex-col md:flex-row gap-4"
      :class="{ 'text-right': isArabic, 'text-left': !isArabic }"
      :dir="isArabic ? 'rtl' : 'ltr'"
    >
      <!-- SIDEBAR -->
      <aside
        class="w-full md:w-64 bg-white p-4 rounded-lg shadow-md h-fit"
        :class="{ 'ml-auto': isArabic }"
      >
        <div class="flex flex-col gap-3">
          <div
            v-for="item in steps"
            :key="item.id"
            class="flex justify-between items-center border rounded-md p-2 text-sm"
            :class="{
              'bg-[#146AAB] text-white': step === item.id,
              'bg-gray-50 text-gray-600': step !== item.id,
              'flex-row-reverse': isArabic,
            }"
          >
            <span>{{ $t(item.labelKey) }}</span>
            <span
              class="bg-white text-[#146AAB] font-bold rounded-full w-5 h-5 flex items-center justify-center"
            >
              {{ item.id }}
            </span>
          </div>
        </div>
      </aside>

      <!-- MAIN CONTENT -->
      <main
        class="flex-1 bg-white p-6 rounded-lg shadow-md"
        :class="{ 'text-right': isArabic, 'text-left': !isArabic }"
      >
        <!-- Step 1 -->
        <div v-if="step === 1">
          <h3 class="text-lg font-semibold mb-4">
            {{ isEditMode ? $t("postAdd.editAd") : $t("postAdd.detailsTitle") }}
          </h3>

          <div class="flex flex-col gap-4">
            <!-- Title -->
            <div>
              <label class="block mb-1 text-sm font-medium">
                {{ $t("postAdd.titleLabel") }}
              </label>
              <input
                v-model="form.title"
                type="text"
                class="w-full border border-gray-300 rounded-md p-2 text-sm"
              />
            </div>

            <!-- Title English (Optional) -->
            <div>
              <label class="block mb-1 text-sm font-medium">
                {{ $t("postAdd.titleLabelEn") }}
                <span class="text-gray-500 text-xs">{{ $t("postAdd.optional") }}</span>
              </label>
              <input
                v-model="form.title_en"
                type="text"
                class="w-full border border-gray-300 rounded-md p-2 text-sm"
              />
            </div>

            <!-- Price -->
            <div>
              <label class="block mb-1 text-sm font-medium">
                {{ $t("postAdd.priceLabel") }}
              </label>
              <input
                v-model="form.price"
                type="number"
                class="w-full border border-gray-300 rounded-md p-2 text-sm"
              />
            </div>

            <div class="mb-3">
              <label class="block mb-1 text-sm font-medium">
                {{ $t("postAdd.currencyLabel") }}
              </label>

              <!-- Radio -->
              <div class="flex flex-wrap gap-2">
                <label
                  v-for="currency in currencies"
                  :key="currency.id"
                  class="cursor-pointer border rounded-md px-4 py-2 text-sm flex items-center justify-center"
                  :class="[
                    form.currency_id === currency.id
                      ? 'bg-[#146AAB] text-white border-[#146AAB]'
                      : 'bg-white text-gray-600 border-gray-300',
                  ]"
                >
                  <input
                    type="radio"
                    :value="currency.id"
                    v-model="form.currency_id"
                    class="hidden"
                  />
                  {{ isArabic ? currency.name : currency.name_en }}
                </label>
              </div>
            </div>

            <!-- Governorate -->
            <div>
              <label class="block mb-1 text-sm font-medium">
                {{ $t("postAdd.governorate") }}
                <span class="text-red-500">*</span>
              </label>
              <div class="relative">
                <input
                  type="text"
                  v-model="governorateSearch"
                  @focus="showGovernorateDropdown = true"
                  @input="filterGovernorates"
                  :placeholder="$t('postAdd.selectGovernorate')"
                  class="w-full border border-gray-300 rounded-md p-2 text-sm"
                />
                <div
                  v-if="showGovernorateDropdown && filteredGovernorates.length"
                  class="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-60 overflow-auto"
                >
                  <div
                    v-for="gov in filteredGovernorates"
                    :key="gov.id"
                    @click="selectGovernorate(gov)"
                    class="px-4 py-2 cursor-pointer hover:bg-blue-50"
                    :class="{ 'bg-blue-100': form.governorate_id === gov.id }"
                  >
                    {{ isArabic ? gov.name : gov.name_en }}
                  </div>
                </div>
              </div>
            </div>

            <!-- Directorate -->
            <div>
              <label class="block mb-1 text-sm font-medium">
                {{ $t("postAdd.directorate") }}
                <span class="text-red-500">*</span>
              </label>
              <div class="relative">
                <input
                  type="text"
                  v-model="directorateSearch"
                  @focus="showDirectorateDropdown = true"
                  @input="filterDirectorates"
                  :placeholder="$t('postAdd.selectDirectorate')"
                  :disabled="!form.governorate_id || isLoadingDirectorates"
                  class="w-full border border-gray-300 rounded-md p-2 text-sm disabled:bg-gray-100 disabled:cursor-not-allowed"
                />
                <div v-if="isLoadingDirectorates" class="absolute right-2 top-2">
                  <i class="pi pi-spinner pi-spin text-gray-400"></i>
                </div>
                <div
                  v-if="showDirectorateDropdown && filteredDirectorates.length"
                  class="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-60 overflow-auto"
                >
                  <div
                    v-for="dir in filteredDirectorates"
                    :key="dir.id"
                    @click="selectDirectorate(dir)"
                    class="px-4 py-2 cursor-pointer hover:bg-blue-50"
                    :class="{ 'bg-blue-100': form.directorate_id === dir.id }"
                  >
                    {{ isArabic ? dir.name : dir.name_en }}
                  </div>
                </div>
              </div>
            </div>

            <div>
              <label class="block mb-1 text-sm font-medium">
                {{ $t("postAdd.location") }}
                <span class="text-gray-500 text-xs">({{ $t("postAdd.optional") }})</span>
              </label>
              <!-- Location picker (optional — no marker unless the user picks) -->
              <PickLocation
                v-model="location"
                :map-id="`ad-map-location`"
              />
            </div>

            <div>
              <label class="block mb-1 text-sm font-medium">
                {{ $t("postAdd.descr") }}
              </label>
              <!-- Textarea -->
              <textarea
                v-model="form.descr"
                class="w-full border border-gray-300 rounded-md p-2 text-sm"
              ></textarea>
            </div>

            <!-- Dynamic Attributes -->
            <div v-if="dynamicAttributes.length">
              <div
                v-for="attr in dynamicAttributes"
                :key="attr.id"
                class="mb-3"
              >
                <label class="block mb-1 text-sm font-medium">
                  {{ isArabic ? attr.name : attr.name_en }}
                  <span v-if="attr.is_required" class="text-red-500">*</span>
                </label>

                <!-- Select -->
                <select
                  v-if="attr.category_attributes_types?.code === 'select'"
                  v-model="form[`attr_${attr.id}`]"
                  class="w-full border border-gray-300 rounded-md p-2 text-sm"
                >
                  <option
                    v-for="val in attr.category_attributes_values"
                    :key="val.id"
                    :value="val.id"
                  >
                    {{ isArabic ? val.name : val.name_en }}
                  </option>
                </select>

                <!-- Text -->
                <input
                  v-else-if="['text', 'input'].includes(attr.category_attributes_types?.code)"
                  v-model="form[`attr_${attr.id}`]"
                  type="text"
                  class="w-full border border-gray-300 rounded-md p-2 text-sm"
                />

                <!-- Textarea -->
                <textarea
                  v-else-if="
                    attr.category_attributes_types?.code === 'textarea'
                  "
                  v-model="form[`attr_${attr.id}`]"
                  class="w-full border border-gray-300 rounded-md p-2 text-sm"
                ></textarea>

                <!-- Number -->
                <input
                  v-else-if="attr.category_attributes_types?.code === 'number'"
                  v-model.number="form[`attr_${attr.id}`]"
                  type="number"
                  class="w-full border border-gray-300 rounded-md p-2 text-sm"
                />

                <!-- Radio -->
                <div
                  v-else-if="attr.category_attributes_types?.code === 'radio'"
                  class="flex flex-wrap gap-2"
                >
                  <label
                    v-for="val in attr.category_attributes_values"
                    :key="val.id"
                    class="cursor-pointer border rounded-md px-4 py-2 text-sm flex items-center justify-center"
                    :class="[
                      form[`attr_${attr.id}`] === val.id
                        ? 'bg-[#146AAB] text-white border-[#146AAB]'
                        : 'bg-white text-gray-600 border-gray-300',
                    ]"
                  >
                    <input
                      type="radio"
                      :value="val.id"
                      v-model="form[`attr_${attr.id}`]"
                      class="hidden"
                    />
                    {{ isArabic ? val.name : val.name_en }}
                  </label>
                </div>

                <!-- Checkbox -->
                <div
                  v-else-if="
                    attr.category_attributes_types?.code === 'checkbox'
                  "
                  class="flex flex-wrap gap-2"
                >
                  <label
                    v-for="val in attr.category_attributes_values"
                    :key="val.id"
                    class="flex items-center gap-2 text-sm"
                  >
                    <input
                      type="checkbox"
                      :value="val.id"
                      v-model="form[`attr_${attr.id}`]"
                    />
                    {{ isArabic ? val.name : val.name_en }}
                  </label>
                </div>
              </div>
            </div>

          </div>

          <!-- FEATURED AD SECTION (only for create mode) -->
          <div
            v-if="!isEditMode"
            class="mt-6 p-6 bg-white rounded-2xl shadow-md border border-gray-200"
          >
            <!-- Header / Toggle -->
            <div class="flex items-center justify-between mb-4">
              <div class="flex items-center gap-3">
                <label class="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    v-model="is_featured"
                    :disabled="wallet.balance <= 0"
                    class="sr-only peer"
                  />
                  <div
                    class="w-11 h-6 rounded-full transition-colors"
                    :class="{
                      'bg-gray-300 peer-checked:bg-blue-600':
                        wallet.balance > 0,
                      'bg-red-200': wallet.balance <= 0,
                    }"
                  ></div>
                  <div
                    class="absolute left-0.5 top-0.5 w-5 h-5 bg-white rounded-full shadow-md peer-checked:translate-x-full transition-transform"
                  ></div>
                </label>
                <span class="font-semibold text-gray-800 text-base">
                  {{ $t("postAdd.makeFeatured") }}
                </span>
              </div>
              <span class="text-sm text-gray-500">{{
                t("postAdd.optional")
              }}</span>
            </div>

            <!-- Wallet Balance -->
            <div
              class="mb-4 p-4 bg-blue-50 rounded-lg flex justify-between items-center"
            >
              <span class="text-sm text-blue-700 font-medium">{{
                $t("wallet.balance")
              }}</span>
              <span class="text-lg font-bold text-blue-900">{{
                wallet?.balance ?? 0
              }}</span>
            </div>

            <!-- Insufficient Balance Warning -->
            <p
              v-if="is_featured && wallet.balance < totalFeaturedPrice"
              class="text-red-500 text-sm mb-3"
            >
              {{ $t("postAdd.insufficientBalance") }}
              <router-link to="/profile" class="underline">{{
                $t("postAdd.depositNow")
              }}</router-link>
            </p>

            <!-- Discount Selector & Featured Price Summary -->
            <transition name="fade">
              <div v-if="is_featured" class="mt-3">
                <!-- Discount Selector -->
                <label class="block mb-2 text-sm font-medium text-gray-700">
                  {{ $t("postAdd.selectDiscount") }}
                </label>
                <div class="relative mb-4">
                  <select
                    v-model="selectedDiscount"
                    class="w-full p-3 border border-gray-300 rounded-lg bg-white text-sm appearance-none pr-10 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option :value="null" class="text-gray-500">
                      {{ $t("postAdd.noDiscount") }}
                    </option>
                    <option
                      v-for="d in discounts"
                      :key="d.id"
                      :value="d.id"
                      :disabled="
                        featuredAdPrice *
                          d.period *
                          (1 - d.percentage / 100) >
                        wallet.balance
                      "
                    >
                      {{ d.percentage }}% - {{ d.period }}
                      {{ $t("postAdd.days") }}
                    </option>
                  </select>
                  <div
                    class="absolute inset-y-0 right-3 flex items-center pointer-events-none text-gray-400"
                  >
                    <svg
                      class="w-4 h-4"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="2"
                      viewBox="0 0 24 24"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                    >
                      <polyline points="6 9 12 15 18 9"></polyline>
                    </svg>
                  </div>
                </div>

                <!-- Featured Price Summary -->
                <div
                  class="p-4 rounded-lg flex flex-col gap-2"
                  :class="
                    wallet.balance < totalFeaturedPrice
                      ? 'bg-red-50'
                      : 'bg-green-50'
                  "
                >
                  <div class="flex justify-between items-center">
                    <span class="text-sm font-medium text-green-700"
                      >{{ $t("postAdd.featuredDays") }}:</span
                    >
                    <span class="text-lg font-bold text-green-900">{{
                      computedFeaturedDays
                    }}</span>
                  </div>
                  <div class="flex justify-between items-center">
                    <span class="text-sm font-medium text-green-700"
                      >{{ $t("postAdd.totalFeaturedPrice") }}:</span
                    >
                    <span class="text-lg font-bold text-green-900">{{
                      totalFeaturedPrice
                    }}</span>
                  </div>
                </div>
              </div>
            </transition>
          </div>

          <div
            class="flex mt-6"
            :class="{ 'justify-start': isArabic, 'justify-end': !isArabic }"
          >
            <button
              @click="validateStepOne"
              class="bg-[#FFE800] text-black font-medium py-2 px-6 rounded-md hover:bg-[#f2de04]"
            >
              {{ $t("postAdd.next") }}
            </button>
          </div>
        </div>

        <!-- Step 2 -->
        <div v-if="step === 2">
          <h3 class="text-lg font-semibold mb-4">
            {{ $t("postAdd.uploadTitle") }}
          </h3>

          <!-- Existing Images (Edit Mode) -->
          <div v-if="isEditMode && existingImages.length" class="mb-6">
            <label class="block mb-2 text-sm font-medium">
              {{ $t("postAdd.existingImages") }}
            </label>
            <div class="grid grid-cols-2 md:grid-cols-4 gap-3">
              <div
                v-for="img in existingImages"
                :key="img.id"
                class="relative border rounded-md overflow-hidden"
                :class="{ 'opacity-50': removedImageIds.includes(img.id) }"
              >
                <img
                  :src="imageUrl(img.image)"
                  class="w-full h-24 object-cover"
                />
                <button
                  @click="toggleRemoveImage(img.id)"
                  type="button"
                  class="absolute top-1 right-1 bg-white rounded-full p-1 border shadow-sm"
                  :class="removedImageIds.includes(img.id) ? 'text-green-600' : 'text-red-600'"
                >
                  <i
                    class="pi"
                    :class="removedImageIds.includes(img.id) ? 'pi-undo' : 'pi-trash'"
                  ></i>
                </button>
                <div
                  v-if="removedImageIds.includes(img.id)"
                  class="absolute bottom-0 left-0 right-0 bg-red-500 text-white text-xs text-center py-1"
                >
                  {{ $t("postAdd.markedForRemoval") }}
                </div>
              </div>
            </div>
          </div>

          <!-- Upload New Images -->
          <div
            class="border-2 border-dashed border-[#146AAB] rounded-lg p-6 flex flex-col items-center justify-center cursor-pointer"
            @click="triggerFileUpload"
          >
            <i class="pi pi-upload text-[#146AAB] text-3xl mb-2"></i>
            <p class="text-sm text-gray-600">{{ $t("postAdd.chooseFile") }}</p>
            <input
              type="file"
              ref="fileInput"
              class="hidden"
              multiple
              accept="image/*"
              @change="handleFiles"
            />
          </div>

          <p v-if="isPreparingImages" class="mt-3 text-sm text-gray-500 flex items-center gap-2">
            <i class="pi pi-spinner pi-spin"></i>
            {{ $t("postAdd.preparingImages") }}
          </p>

          <div
            v-if="uploadedFiles.length"
            class="mt-4 grid grid-cols-2 md:grid-cols-4 gap-3"
          >
            <div
              v-for="(file, index) in uploadedFiles"
              :key="index"
              class="relative border rounded-md overflow-hidden"
            >
              <img :src="file.preview" class="w-full h-24 object-cover" />
              <button
                @click="removeUploadedFile(index)"
                type="button"
                class="absolute top-1 right-1 bg-white rounded-full p-1 text-red-600 border shadow-sm"
              >
                <i class="pi pi-times"></i>
              </button>
            </div>
          </div>

          <div class="flex mt-6" :class="{ 'flex-row-reverse': isArabic }">
            <button
              @click="step = 1"
              :disabled="isSubmitting"
              class="bg-[#EDEFF2] text-gray-600 py-2 px-6 rounded-md mr-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {{ $t("postAdd.previous") }}
            </button>
            <button
              @click="submitAd"
              :disabled="isSubmitting"
              class="bg-[#FFE800] text-black font-medium py-2 px-6 rounded-md flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <i v-if="isSubmitting" class="pi pi-spinner pi-spin"></i>
              {{ submitLabel }}
            </button>
          </div>
        </div>

        <!-- Step 3 -->
        <div
          v-if="step === 3"
          class="flex flex-col items-center justify-center h-[50vh]"
        >
          <img src="/images/success.png" alt="success" class="w-24 mb-4" />
          <p class="text-lg font-semibold">{{ $t("postAdd.thankYou") }}</p>
          <p class="text-sm text-gray-600 mb-4">
            {{ $t("postAdd.underReview") }}
          </p>
          <router-link
            to="/"
            class="bg-[#FFE800] text-black font-medium py-2 px-6 rounded-md"
          >
            {{ $t("postAdd.home") }}
          </router-link>
        </div>
      </main>
    </div>
  </app-layout>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from "vue";
import { useI18n } from "vue-i18n";
import { useRoute } from "vue-router";
import requestService from "../services/api/requestService";
import AppLayout from "../Layout/AppLayout.vue";
import PickLocation from "../components/PickLocation.vue";
import { showError, showWarning, showSuccess } from "../utils/notifications";
import { useAuthStore } from "../store/auth";
import { MEDIA_URL, ensureFreshAccessToken } from "../services/axios";
import { compressImages } from "../utils/compressImage";
import { adSubmitErrorMessage } from "../utils/adSubmitError";

const authStore = useAuthStore();
const { locale, t } = useI18n();
const isArabic = computed(() => locale.value === "ar");
const currentUser = computed(() => authStore?.user);
const route = useRoute();
const categoryId = route.params.categoryId;

// Edit mode support
const adId = route.params.adId ? Number(route.params.adId) : null;
const isEditMode = computed(() => !!adId);

const step = ref(1);
const fileInput = ref(null);
const uploadedFiles = ref([]);
const dynamicAttributes = ref([]);
const currencies = ref([]);
const categoryData = ref(null);

// Existing images for edit mode
const existingImages = ref([]);
const removedImageIds = ref([]);

// Submission loading state
const isSubmitting = ref(false);
// Upload progress 0–100 while the photos are being sent (null = not uploading)
const uploadProgress = ref(null);
// Photos are shrunk in the background right after they are picked
const isPreparingImages = ref(false);
let pendingImageWork = Promise.resolve();
let preparingBatches = 0;

// Helper to build image URL
const imageUrl = (filename) => `${MEDIA_URL}/${filename}`;

const form = ref({
  title: "",
  title_en: "",
  price: "",
  descr: null,
  governorate_id: null,
  directorate_id: null,
});

// Governorate & Directorate
const governorates = ref([]);
const directorates = ref([]);
const governorateSearch = ref('');
const directorateSearch = ref('');
const showGovernorateDropdown = ref(false);
const showDirectorateDropdown = ref(false);
const isLoadingDirectorates = ref(false);

const filteredGovernorates = computed(() => {
  if (!governorateSearch.value) return governorates.value;
  const search = governorateSearch.value.toLowerCase();
  return governorates.value.filter(g =>
    g.name.toLowerCase().includes(search) ||
    g.name_en.toLowerCase().includes(search)
  );
});

const filteredDirectorates = computed(() => {
  if (!directorateSearch.value) return directorates.value;
  const search = directorateSearch.value.toLowerCase();
  return directorates.value.filter(d =>
    d.name.toLowerCase().includes(search) ||
    d.name_en.toLowerCase().includes(search)
  );
});

const filterGovernorates = () => {
  showGovernorateDropdown.value = true;
};

const filterDirectorates = () => {
  showDirectorateDropdown.value = true;
};

const selectGovernorate = async (gov) => {
  form.value.governorate_id = gov.id;
  governorateSearch.value = isArabic.value ? gov.name : gov.name_en;
  showGovernorateDropdown.value = false;

  // Reset directorate
  form.value.directorate_id = null;
  directorateSearch.value = '';
  directorates.value = [];

  // Fetch directorates for the selected governorate
  await fetchDirectorates(gov.id);
};

const selectDirectorate = (dir) => {
  form.value.directorate_id = dir.id;
  directorateSearch.value = isArabic.value ? dir.name : dir.name_en;
  showDirectorateDropdown.value = false;
};

const fetchGovernorates = async () => {
  try {
    const res = await requestService.getAll('/locations/governorates');
    governorates.value = res.data || [];
  } catch (err) {
    console.error('Error fetching governorates:', err);
  }
};

const fetchDirectorates = async (governorateId) => {
  isLoadingDirectorates.value = true;
  try {
    const res = await requestService.getAll(`/locations/governorates/${governorateId}/directorates`);
    directorates.value = res.data || [];
  } catch (err) {
    console.error('Error fetching directorates:', err);
  } finally {
    isLoadingDirectorates.value = false;
  }
};

// Close dropdowns when clicking outside
const closeDropdowns = (e) => {
  if (!e.target.closest('.relative')) {
    showGovernorateDropdown.value = false;
    showDirectorateDropdown.value = false;
  }
};

const wallet = computed(() => {
  return authStore.user?.user_wallet?.[0] ?? { balance: 0 };
});

const discounts = ref([]);
const is_featured = ref(false);
const selectedDiscount = ref(null);

const featuredAdPrice = ref(0);
const featuredAdDays = ref(0);

const computedFeaturedDays = computed(() => {
  if (!is_featured.value) return 0;

  // A selected discount option's period IS the featured duration — it replaces
  // the default days, it does not add to them (matches the API and the app).
  if (selectedDiscount.value) {
    const discount = discounts.value.find(
      (d) => d.id === selectedDiscount.value
    );
    if (discount) return discount.period;
  }

  return featuredAdDays.value;
});

const totalFeaturedPrice = computed(() => {
  if (!is_featured.value || featuredAdPrice.value === 0) return 0;

  let days = computedFeaturedDays.value;
  let price = featuredAdPrice.value * days;

  if (selectedDiscount.value) {
    const discount = discounts.value.find(
      (d) => d.id === selectedDiscount.value
    );
    if (discount) {
      price = price - (price * discount.percentage) / 100;
    }
  }

  return price;
});

const location = ref({
  lat: null,
  lng: null,
  address: "",
});

const steps = [
  { id: 1, labelKey: "steps.details" },
  { id: 2, labelKey: "steps.images" },
];

const fetchDiscounts = async () => {
  try {
    const res = await requestService.getAll(`/ads/discounts`);
    discounts.value = res.data;
  } catch (error) {
    console.log(error);
  }
};

const fetchFeaturedSettings = async () => {
  try {
    const res = await requestService.getAll("/ads/featured-settings");
    featuredAdPrice.value = res.data.featured_ad_price;
    featuredAdDays.value = res.data.featured_ad_days_count;
  } catch (err) {
    console.error("Error fetching featured settings:", err);
  }
};

const fetchCategoryAttributes = async () => {
  try {
    const res = await requestService.getAll(
      `/categories/${categoryId}/attributes`
    );
    categoryData.value = res.data;
    dynamicAttributes.value =
      res.data?.category_attributes?.sort(
        (a, b) => a.attribute_order - b.attribute_order
      ) || [];

    // Initialize form keys based on attribute types
    dynamicAttributes.value.forEach((attr) => {
      if (attr.category_attributes_types?.code === "checkbox") {
        form.value[`attr_${attr.id}`] = [];
      } else {
        form.value[`attr_${attr.id}`] = null;
      }
    });
  } catch (err) {
    console.error("Error loading attributes:", err);
  }
};

const fetchCurrencies = async () => {
  try {
    const res = await requestService.getAll(`/currencies`);
    currencies.value = res.data;
  } catch (err) {
    console.error("Error loading currencies:", err);
  }
};

// Load ad for edit mode
const loadAdForEdit = async () => {
  if (!adId) return;

  try {
    const res = await requestService.getAll(`/ads/${adId}?includes=images,attributes`);
    const ad = res.data;
    if (!ad) return;

    // Populate basic fields
    form.value.title = ad.title || '';
    form.value.title_en = ad.title_en || '';
    form.value.price = ad.price || '';
    form.value.descr = ad.descr || '';
    form.value.currency_id = ad.currency_id;

    // Populate location
    location.value.lat = ad.lat;
    location.value.lng = ad.lng;
    location.value.address = ad.address || '';

    // Populate governorate and directorate
    if (ad.governorate_id) {
      form.value.governorate_id = ad.governorate_id;
      const gov = governorates.value.find(g => g.id === ad.governorate_id);
      if (gov) {
        governorateSearch.value = isArabic.value ? gov.name : gov.name_en;
      }
      // Fetch directorates and set selected
      await fetchDirectorates(ad.governorate_id);
      if (ad.directorate_id) {
        form.value.directorate_id = ad.directorate_id;
        const dir = directorates.value.find(d => d.id === ad.directorate_id);
        if (dir) {
          directorateSearch.value = isArabic.value ? dir.name : dir.name_en;
        }
      }
    }

    // Populate existing images
    existingImages.value = ad.ads_images || [];

    // Populate dynamic attributes
    const adAttributes = ad.ad_attributes || [];
    adAttributes.forEach((attr) => {
      const attrId = attr.category_attribute_id;
      const attrDef = dynamicAttributes.value.find(a => a.id === attrId);
      if (!attrDef) return;

      const type = attrDef.category_attributes_types?.code;

      if (type === 'checkbox') {
        // Create stores one row per checked value — merge them all.
        const values = (attr.ad_attribute_options || []).map(opt => opt.category_attribute_value_id);
        const previous = form.value[`attr_${attrId}`];
        form.value[`attr_${attrId}`] = [
          ...new Set([...(Array.isArray(previous) ? previous : []), ...values]),
        ];
      } else if (['select', 'radio'].includes(type)) {
        const firstOption = attr.ad_attribute_options?.[0];
        form.value[`attr_${attrId}`] = firstOption?.category_attribute_value_id || null;
      } else {
        form.value[`attr_${attrId}`] = attr.text || attr.text_en || null;
      }
    });

  } catch (err) {
    console.error("Error loading ad for edit:", err);
    showError(t("postAdd.errorMessage"));
  }
};

onMounted(async () => {
  await fetchCategoryAttributes();
  fetchCurrencies();
  fetchDiscounts();
  fetchFeaturedSettings();
  fetchGovernorates();

  // Add click outside listener for dropdowns
  document.addEventListener('click', closeDropdowns);

  // Load ad data if in edit mode
  if (isEditMode.value) {
    await loadAdForEdit();
  }
});

onUnmounted(() => {
  document.removeEventListener('click', closeDropdowns);
});

const validateStepOne = () => {
  // Basic validation - title_en is now optional
  if (
    !form.value.title ||
    !form.value.price ||
    !form.value?.currency_id
  ) {
    showWarning(t("validation.all_fields_required"));
    return;
  }

  // Validate governorate
  if (!form.value.governorate_id) {
    showWarning(t("postAdd.governorateRequired"));
    return;
  }

  // Validate directorate
  if (!form.value.directorate_id) {
    showWarning(t("postAdd.directorateRequired"));
    return;
  }

  // Dynamic fields
  for (const attr of dynamicAttributes.value) {
    if (attr.is_required && !form.value[`attr_${attr.id}`]) {
      showWarning(
        `${isArabic.value ? attr.name : attr.name_en} ${t(
          "validation.all_fields_required"
        )}`
      );
      return;
    }
  }

  // Featured ad balance check (only for create mode)
  if (!isEditMode.value && is_featured.value && wallet.balance < totalFeaturedPrice.value) {
    showWarning(t("postAdd.insufficientBalance"));
    return;
  }

  step.value = 2;
};

const triggerFileUpload = () => fileInput.value?.click();

const handleFiles = (e) => {
  const files = Array.from(e.target.files || []);
  // Allow picking the same file again after removing it
  if (e.target) e.target.value = "";
  if (!files.length) return;

  preparingBatches += 1;
  isPreparingImages.value = true;
  // Chained so photos keep the order they were picked in.
  pendingImageWork = pendingImageWork.then(async () => {
    try {
      // Shrink big camera photos before upload (see utils/compressImage.js)
      const compressed = await compressImages(files);
      const newFiles = compressed.map((f) => ({
        file: f,
        preview: URL.createObjectURL(f),
      }));
      uploadedFiles.value = [...uploadedFiles.value, ...newFiles];
    } finally {
      preparingBatches -= 1;
      if (preparingBatches === 0) isPreparingImages.value = false;
    }
  });
};

const removeUploadedFile = (index) => {
  uploadedFiles.value.splice(index, 1);
};

const toggleRemoveImage = (id) => {
  const idx = removedImageIds.value.indexOf(id);
  if (idx === -1) {
    removedImageIds.value.push(id);
  } else {
    removedImageIds.value.splice(idx, 1);
  }
};

const submitAd = async () => {
  // Prevent double submission
  if (isSubmitting.value) return;

  // For create mode, require at least one image
  // For edit mode, allow if there are existing images not all removed
  const hasNewImages = uploadedFiles.value.length > 0;
  const hasRemainingExistingImages = existingImages.value.length > removedImageIds.value.length;

  if (!isEditMode.value && !hasNewImages) {
    showError(t("validation.uploadImages"));
    return;
  }

  if (isEditMode.value && !hasNewImages && !hasRemainingExistingImages) {
    showError(t("validation.uploadImages"));
    return;
  }

  // Featured ad balance check before submitting (only for create mode)
  if (!isEditMode.value && is_featured.value && wallet.balance < totalFeaturedPrice.value) {
    showWarning(t("postAdd.insufficientBalance"));
    return;
  }

  isSubmitting.value = true;

  try {
    // Wait for photos that are still being prepared, and make sure the login
    // token is valid so the photo upload isn't rejected and sent twice.
    await pendingImageWork;
    await ensureFreshAccessToken();

    const formData = new FormData();
    formData.append("user_id", currentUser?.value?.id);
    formData.append("title", form.value.title);
    // English title is optional — fall back to the Arabic title when left blank.
    const titleEn = (form.value.title_en || '').trim();
    formData.append("title_en", titleEn !== '' ? titleEn : form.value.title);
    formData.append("currency_id", form.value.currency_id);
    formData.append("price", form.value.price);
    formData.append("descr", form.value.descr || '');
    formData.append("governorate_id", form.value.governorate_id);
    formData.append("directorate_id", form.value.directorate_id);

    // Location is now optional
    if (location.value?.lat) {
      formData.append("lat", location.value.lat);
    }
    if (location.value?.lng) {
      formData.append("lng", location.value.lng);
    }
    if (location.value?.address) {
      formData.append("address", location.value.address);
    }

    // Add featured data (only for create mode)
    if (!isEditMode.value && is_featured.value) {
      formData.append(
        "featured",
        JSON.stringify({
          discount_id: selectedDiscount.value || null,
          status: true,
        })
      );
    }

    // Build attributes payload - only include attributes with actual values
    const attributesPayload = dynamicAttributes.value.flatMap((attr) => {
      const val = form.value[`attr_${attr.id}`];
      const type = attr.category_attributes_types?.code;

      if (["radio", "select", "checkbox"].includes(type)) {
        // Skip if no value selected
        if (!val) return [];
        if (Array.isArray(val)) {
          // Skip empty arrays (nothing selected)
          if (val.length === 0) return [];
          // Filter out invalid values (0, null, undefined, empty strings)
          return val
            .filter((v) => v && Number(v) > 0)
            .map((v) => ({
              category_attribute_id: attr.id,
              category_attribute_value_id: Number(v),
            }));
        }
        // Skip if value is 0 or invalid
        const numVal = Number(val);
        if (!numVal || numVal <= 0) return [];
        return [
          {
            category_attribute_id: attr.id,
            category_attribute_value_id: numVal,
          },
        ];
      }

      if (["text", "input", "textarea", "number"].includes(type)) {
        // Skip if no value or empty string
        if (val === null || val === undefined || val === '') return [];
        const strVal = String(val).trim();
        if (strVal === '') return [];
        return [
          {
            category_attribute_id: attr.id,
            text: strVal,
          },
        ];
      }

      return [];
    });

    formData.append("attributes", JSON.stringify(attributesPayload));
    formData.append("ad_categories", JSON.stringify([categoryId]));

    // Append new images
    uploadedFiles.value.forEach((fileObj) => {
      formData.append("ads_images", fileObj.file);
    });

    // Add removed image IDs for edit mode
    if (isEditMode.value && removedImageIds.value.length) {
      formData.append("remove_image_ids", JSON.stringify(removedImageIds.value));
    }

    uploadProgress.value = 0;
    const uploadOptions = {
      onUploadProgress: (e) => {
        if (e.total) {
          uploadProgress.value = Math.min(100, Math.round((e.loaded / e.total) * 100));
        }
      },
    };

    let res;
    if (isEditMode.value) {
      // Use PATCH for edit
      res = await requestService.patch(`/ads/${adId}`, formData, uploadOptions);
    } else {
      // Use POST for create
      res = await requestService.create("/ads", formData, uploadOptions);
    }

    showSuccess(res?.message || t("postAdd.successMessage"));
    step.value = 3;
  } catch (err) {
    console.error("Ad submission failed:", err);
    showError(adSubmitErrorMessage(err, t));
  } finally {
    isSubmitting.value = false;
    uploadProgress.value = null;
  }
};

// Button label while posting: preparing photos → uploading N% → saving.
const submitLabel = computed(() => {
  if (!isSubmitting.value) {
    return isEditMode.value ? t("postAdd.update") : t("postAdd.submit");
  }
  if (uploadProgress.value === null) return t("postAdd.preparingImages");
  if (uploadProgress.value < 100) {
    return `${t("postAdd.uploadingImages")} ${uploadProgress.value}%`;
  }
  return t("postAdd.submitting");
});
</script>

<style>
.fade-enter-active,
.fade-leave-active {
  transition: all 0.3s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
  transform: translateY(-5px);
}
</style>
