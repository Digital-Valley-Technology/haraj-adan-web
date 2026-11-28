/**
 * User-facing message for a failed post/edit-ad request (errors thrown by
 * requestService.create/patch). Validation messages from the API are shown
 * as they are; server errors and lost connections get a clear, translated
 * message instead of "Internal server error".
 */
export function adSubmitErrorMessage(err, t) {
  if (err?.isNetworkError) return t("postAdd.networkError");
  if (err?.status === 413) return t("postAdd.errorMessage");
  if (err?.status >= 500) return t("postAdd.serverError");
  return err?.message || t("postAdd.errorMessage");
}
